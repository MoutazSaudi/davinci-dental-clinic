import "server-only";
import { constants } from "node:fs";
import fs from "node:fs/promises";
import { extname, join } from "node:path";
import { Readable } from "node:stream";

// Keep the existing directory and URLs. These are runtime files, not build inputs.
export function imageStorageDirectory() {
  return join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
}

export async function storeImage(file: File) {
  const directory = imageStorageDirectory();
  await fs.mkdir(/* turbopackIgnore: true */ directory, { recursive: true });
  const safeName = (file.name || "upload").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
  const filename = `${Date.now()}-${safeName}`;
  await fs.writeFile(join(/* turbopackIgnore: true */ directory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
  return `/uploads/${filename}`;
}

const contentTypes: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".jfif": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".bmp": "image/bmp",
  ".tif": "image/tiff", ".tiff": "image/tiff", ".heic": "image/heic", ".heif": "image/heif",
};

export async function serveImage(filename: string, head = false): Promise<Response> {
  // Only flat filenames produced by the image uploader; never decode a path here.
  if (!/^\d+-[a-zA-Z0-9._-]+$/.test(filename)) return new Response(null, { status: 404 });
  const path = join(/* turbopackIgnore: true */ imageStorageDirectory(), filename);
  let file;
  try {
    file = await fs.open(/* turbopackIgnore: true */ path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && ["ENOENT", "ENOTDIR", "ELOOP"].includes(String(error.code))) {
      return new Response(null, { status: 404 });
    }
    throw error;
  }
  try {
    const stat = await file.stat();
    if (!stat.isFile()) {
      await file.close();
      return new Response(null, { status: 404 });
    }
    const headers = {
      "Content-Type": contentTypes[extname(filename).toLowerCase()] ?? "application/octet-stream",
      "Content-Length": String(stat.size),
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    };
    if (head) {
      await file.close();
      return new Response(null, { headers });
    }
    const stream = Readable.toWeb(file.createReadStream({ autoClose: true })) as ReadableStream<Uint8Array>;
    return new Response(stream, { headers });
  } catch (error) {
    await file.close();
    throw error;
  }
}
