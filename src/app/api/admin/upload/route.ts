export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { storeImage } from "@/lib/services/image-storage";

export async function POST(req: Request) {
  const auth = await requirePermissionApi("GALLERY");
  if (auth instanceof NextResponse) return auth;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file received" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }

    const url = await storeImage(file);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Image upload failed", { code: error && typeof error === "object" && "code" in error ? error.code : "UNKNOWN" });
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 },
    );
  }
}
