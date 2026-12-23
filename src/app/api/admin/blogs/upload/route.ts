export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { storeImage } from "@/lib/services/image-storage";
import { validateBlogImageFile } from "@/lib/validations/blog-image";

export async function POST(request: Request) {
  const auth = await requirePermissionApi("BLOGS");
  if (auth instanceof NextResponse) return auth;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "invalid_file" }, { status: 400 });
    }
    const validationError = await validateBlogImageFile(file);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: validationError === "image_too_large" ? 413 : 400 }
      );
    }

    const url = await storeImage(file);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Blog image upload failed", {
      code:
        error && typeof error === "object" && "code" in error
          ? String(error.code)
          : "UNKNOWN",
    });
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }
}
