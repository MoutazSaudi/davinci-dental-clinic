import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "cheerio";
import type { Prisma } from "@prisma/client";
import { doctorSchema } from "../src/lib/validations/doctor";
import { ADMIN_I18N } from "../src/lib/admin-i18n";
import DoctorForm from "../src/app/admin/(dashboard)/doctors/DoctorForm";
import { emptyDoctorDraft } from "../src/app/admin/(dashboard)/doctors/types";
import prisma from "../src/lib/prisma";
import { serveImage, imageStorageDirectory } from "../src/lib/services/image-storage";

const validDoctor = {
  slug: "test-doctor", name: { en: "Test Doctor", ar: "طبيب اختبار" },
  specialization: { en: "", ar: "" }, bio: { en: "", ar: "" },
};
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=", "base64");

test("doctor socials accept omitted, null, empty and whitespace values independently", () => {
  for (const value of [undefined, null, "", "   "]) {
    const parsed = doctorSchema.parse({ ...validDoctor, instagram: value, linkedin: value });
    assert.equal(parsed.instagram, value === undefined ? undefined : null);
    assert.equal(parsed.linkedin, value === undefined ? undefined : null);
  }
  const links = { instagram: "https://instagram.com/existing", linkedin: "https://linkedin.com/in/existing" };
  assert.deepEqual(doctorSchema.parse({ ...validDoctor, ...links }), { ...validDoctor, ...links });
  assert.equal(doctorSchema.parse({ ...validDoctor, instagram: ` ${links.instagram} ` }).instagram, links.instagram);
  assert.equal(doctorSchema.parse({ ...validDoctor, instagram: links.instagram, linkedin: null }).instagram, links.instagram);
  assert.equal(doctorSchema.parse({ ...validDoctor, instagram: null, linkedin: links.linkedin }).linkedin, links.linkedin);
  for (const invalid of [{ slug: "" }, { name: { en: "", ar: "طبيب" } }, { name: { en: "Doctor", ar: "" } }, { instagram: 123 }, { linkedin: {} }, { status: "INVALID" }, { sortOrder: 1.5 }]) {
    assert.equal(doctorSchema.safeParse({ ...validDoctor, ...invalid }).success, false);
  }
  assert.equal(doctorSchema.safeParse({ ...emptyDoctorDraft, ...validDoctor, image: undefined }).success, true);
});

test("doctor creation and edit forms retain optional social inputs and labels in both languages", () => {
  const existingDoctor = {
    ...emptyDoctorDraft, ...validDoctor, id: "existing-doctor",
    instagram: "https://instagram.com/existing", linkedin: "https://linkedin.com/in/existing",
  };
  for (const editing of [null, existingDoctor]) {
    const html = renderToStaticMarkup(createElement(DoctorForm, { open: true, editing, onClose() {}, onSaved() {} }));
    const $ = load(html);
    assert.equal($("h3").text(), editing ? ADMIN_I18N.en.doctors.formTitleEdit : ADMIN_I18N.en.doctors.formTitleNew);
    for (const name of ["instagram", "linkedin"]) {
      const input = $(`input[name='${name}']`);
      assert.equal(input.length, 1);
      assert.equal(input.attr("required"), undefined);
      assert.equal(input.attr("value"), "");
      assert.match(input.closest("label").text(), /optional/);
    }
  }
  for (const key of ["instagramUrl", "linkedinUrl"] as const) {
    assert.match(ADMIN_I18N.en.doctors[key], /optional/);
    assert.match(ADMIN_I18N.ar.doctors[key], /اختياري/);
  }
});

test("doctor API normalizes social fields for create/update and preserves omitted links on update", async t => {
  const previous = process.env.AUTH_ENABLED;
  process.env.AUTH_ENABLED = "false";
  t.after(() => { if (previous === undefined) delete process.env.AUTH_ENABLED; else process.env.AUTH_ENABLED = previous; });
  const cache: typeof import("next/cache") = createRequire(import.meta.url)("next/cache");
  const revalidate = t.mock.method(cache, "revalidatePath", () => undefined);
  const record = { id: "test", ...validDoctor, image: null, instagram: null, linkedin: null, sortOrder: 0, status: "PUBLISHED", translations: [] };
  const creates: Prisma.DoctorCreateArgs[] = [];
  const updates: Prisma.DoctorUpdateArgs[] = [];
  let intercept = true;
  t.after(() => { intercept = false; });
  // Prisma delegates are proxies without normal method property descriptors.
  // Intercept their middleware boundary; no database is contacted by this test.
  prisma.$use(async (params, next) => {
    if (intercept && params.model === "Doctor") {
      if (params.action === "create") { creates.push(params.args); return record; }
      if (params.action === "update") { updates.push(params.args); return record; }
    }
    return next(params);
  });
  const { POST, PUT } = await import("../src/app/api/admin/doctors/route");
  const request = (method: string, body: unknown) => new Request("http://localhost/api/admin/doctors?id=test", { method, body: JSON.stringify(body), headers: { "Content-Type": "application/json" } });
  for (const value of [undefined, null, "", "   "]) {
    const body = { ...validDoctor, instagram: value, linkedin: value };
    assert.equal((await POST(request("POST", body))).status, 201);
    const created = creates.at(-1)!.data;
    assert.equal(created.instagram, null);
    assert.equal(created.linkedin, null);
    assert.equal((await PUT(request("PUT", body))).status, 200);
    const updated = updates.at(-1)!.data;
    assert.equal(updated.instagram, value === undefined ? undefined : null);
    assert.equal(updated.linkedin, value === undefined ? undefined : null);
  }
  const links = { instagram: "https://instagram.com/existing", linkedin: "https://linkedin.com/in/existing" };
  assert.equal((await PUT(request("PUT", { ...validDoctor, ...links }))).status, 200);
  assert.equal(updates.at(-1)!.data.instagram, links.instagram);
  assert.equal(updates.at(-1)!.data.linkedin, links.linkedin);
  for (const social of ["instagram", "linkedin"] as const) {
    const body = { ...validDoctor, [social]: links[social] };
    assert.equal((await POST(request("POST", body))).status, 201);
    assert.equal(creates.at(-1)!.data[social], links[social]);
    const omitted = social === "instagram" ? "linkedin" : "instagram";
    assert.equal(creates.at(-1)!.data[omitted], null);
    assert.equal((await PUT(request("PUT", body))).status, 200);
    assert.equal(updates.at(-1)!.data[social], links[social]);
    assert.equal(updates.at(-1)!.data[omitted], undefined);
  }
  assert.equal((await POST(request("POST", { ...validDoctor, name: { en: "", ar: "" } }))).status, 400);
  assert.ok(revalidate.mock.calls.some(call => call.arguments[0] === "/ar/doctors"));
  assert.ok(revalidate.mock.calls.some(call => call.arguments[0] === "/en/doctors"));
});

test("image upload returns a retrievable URL; existing files, HEAD and path isolation", async t => {
  const cwd = process.cwd();
  const directory = await mkdtemp(join(tmpdir(), "dental-clinic-images-"));
  const previous = process.env.AUTH_ENABLED;
  process.env.AUTH_ENABLED = "false";
  process.chdir(directory);
  t.after(async () => {
    process.chdir(cwd);
    if (previous === undefined) delete process.env.AUTH_ENABLED; else process.env.AUTH_ENABLED = previous;
    await rm(directory, { recursive: true, force: true });
  });
  const { POST } = await import("../src/app/api/admin/upload/route");
  const { GET, HEAD } = await import("../src/app/uploads/[filename]/route");
  const upload = (file?: File) => {
    const data = new FormData();
    if (file) data.set("file", file);
    return POST(new Request("http://localhost/api/admin/upload", { method: "POST", body: data }));
  };
  assert.equal((await upload()).status, 400);
  assert.equal((await upload(new File(["text"], "file.txt", { type: "text/plain" }))).status, 400);
  const response = await upload(new File([png], "../../logo 1.png", { type: "image/png" }));
  assert.equal(response.status, 201);
  const { url } = await response.json();
  assert.match(url, /^\/uploads\/\d+-[a-zA-Z0-9._-]+\.png$/);
  const context = { params: Promise.resolve({ filename: url.split("/").pop() }) };
  const delivered = await GET(new Request(`http://localhost${url}`), context);
  assert.equal(delivered.status, 200);
  assert.equal(delivered.headers.get("content-type"), "image/png");
  assert.equal(delivered.headers.get("content-length"), String(png.length));
  assert.deepEqual(Buffer.from(await delivered.arrayBuffer()), png);
  assert.deepEqual(await readFile(join(directory, "public", url)), png);
  const head = await HEAD(new Request(`http://localhost${url}`, { method: "HEAD" }), context);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), String(png.length));
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const legacy = "1795075085375-Dourleem-Interlocking-Ribbon-Logo-1-.png";
  await writeFile(join(imageStorageDirectory(), legacy), png);
  assert.deepEqual(Buffer.from(await (await serveImage(legacy)).arrayBuffer()), png);
  await symlink(join(directory, "public", url), join(imageStorageDirectory(), "123-link.png"));
  await mkdir(join(imageStorageDirectory(), "123-directory.png"));
  for (const filename of ["../.env", "..\\.env", "%2e%2e%2f.env", "/etc/passwd", "123-../secret.png", "123-link.png", "123-directory.png", "123-missing.png"]) {
    assert.equal((await serveImage(filename)).status, 404);
  }
  assert.equal((await readdir(imageStorageDirectory())).length, 4);
});
