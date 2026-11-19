import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { copyFile, readFile, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

test("production Next.js retrieves an image uploaded after server startup", { timeout: 60000 }, async t => {
  const project = process.cwd();
  const legacyUrl = "/uploads/1793046300927-zam-logo.png";
  const bytes = await readFile(join(project, "public", legacyUrl));
  const child = spawn(process.execPath, [resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "0"], {
    cwd: project, env: { ...process.env, NODE_ENV: "production" }, stdio: ["ignore", "pipe", "pipe"],
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = once(child, "exit");
      child.kill("SIGTERM");
      await stopped;
    }
  });
  const base = await new Promise<string>((resolveReady, reject) => {
    let output = "";
    const timer = setTimeout(() => reject(new Error(`Production server did not start: ${output}`)), 30000);
    const inspect = (chunk: Buffer) => {
      output += chunk.toString();
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url && output.includes("Ready in")) {
        clearTimeout(timer);
        resolveReady(url);
      }
    };
    child.stdout.on("data", inspect);
    child.stderr.on("data", inspect);
    child.once("error", error => { clearTimeout(timer); reject(error); });
    child.once("exit", code => { clearTimeout(timer); reject(new Error(`Production server exited (${code}): ${output}`)); });
  });

  // Complete an actual request before creating files to ensure this exercises
  // uploads after the production router and its static index are initialized.
  const initial = await fetch(`${base}${legacyUrl}`);
  assert.equal(initial.status, 200);
  assert.deepEqual(Buffer.from(await initial.arrayBuffer()), bytes);

  // Use the real upload handler with the existing development auth bypass only
  // in this test process. The separate production server still enforces auth.
  const keys = ["AUTH_ENABLED", "NODE_ENV"];
  const previous = new Map(keys.map(key => [key, process.env[key]]));
  process.env.AUTH_ENABLED = "false";
  Object.assign(process.env, { NODE_ENV: "test" });
  t.after(() => {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  });
  const { POST } = await import("../src/app/api/admin/upload/route");
  const form = new FormData();
  form.set("file", new File([bytes], `regression-${randomUUID()}.png`, { type: "image/png" }));
  const uploaded = await POST(new Request(`${base}/api/admin/upload`, { method: "POST", body: form }));
  assert.equal(uploaded.status, 201);
  const { url } = await uploaded.json();
  assert.match(url, /^\/uploads\/\d+-regression-[a-f0-9-]+\.png$/);
  t.after(() => rm(join(project, "public", url), { force: true }));

  // Reproduce the original serving failure independently of our delivery route:
  // an identical file created under public after startup is absent from Next's
  // static index. Its bytes exist, but the static-only URL returns HTML 404.
  const staticUrl = `/images/upload-static-control-${randomUUID()}.png`;
  const staticPath = join(project, "public", staticUrl);
  await copyFile(join(project, "public", url), staticPath);
  t.after(() => rm(staticPath, { force: true }));
  assert.deepEqual(await readFile(staticPath), bytes);
  const staticResponse = await fetch(`${base}${staticUrl}`);
  assert.equal(staticResponse.status, 404);
  assert.match(staticResponse.headers.get("content-type") ?? "", /^text\/html/);
  await staticResponse.arrayBuffer();

  const response = await fetch(`${base}${url}`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/png");
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
  const head = await fetch(`${base}${url}`, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), String(bytes.length));
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const legacy = await fetch(`${base}${legacyUrl}`);
  assert.equal(legacy.status, 200);
  assert.deepEqual(Buffer.from(await legacy.arrayBuffer()), bytes);
  const optimized = await fetch(`${base}/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`);
  assert.equal(optimized.status, 200);
  assert.match(optimized.headers.get("content-type") ?? "", /^image\//);
  await optimized.arrayBuffer();
  assert.equal((await fetch(`${base}/uploads/123-missing.png`)).status, 404);
  assert.equal((await fetch(`${base}/api/admin/upload`, { method: "POST" })).status, 401);
});
