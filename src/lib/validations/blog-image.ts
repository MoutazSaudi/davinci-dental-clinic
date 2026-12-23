export const MAX_BLOG_IMAGE_BYTES = 5 * 1024 * 1024;

const imageTypes: Record<
  string,
  { extensions: string[]; matches: (bytes: Uint8Array) => boolean }
> = {
  "image/gif": {
    extensions: ["gif"],
    matches: (bytes) =>
      bytes.length >= 6 &&
      (String.fromCharCode(...bytes.subarray(0, 6)) === "GIF87a" ||
        String.fromCharCode(...bytes.subarray(0, 6)) === "GIF89a"),
  },
  "image/jpeg": {
    extensions: ["jpg", "jpeg"],
    matches: (bytes) =>
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff,
  },
  "image/png": {
    extensions: ["png"],
    matches: (bytes) =>
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  "image/webp": {
    extensions: ["webp"],
    matches: (bytes) =>
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP",
  },
};

export async function validateBlogImageFile(file: File) {
  if (file.size === 0) return "invalid_image";
  if (file.size > MAX_BLOG_IMAGE_BYTES) return "image_too_large";

  const type = imageTypes[file.type];
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!type || !extension || !type.extensions.includes(extension)) {
    return "invalid_image";
  }

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  return type.matches(bytes) ? null : "invalid_image";
}
