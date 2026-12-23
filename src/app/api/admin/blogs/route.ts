export const dynamic = "force-dynamic";
export const revalidate = 0;

import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { revalidateBlogPages } from "@/lib/blog/revalidate";
import {
  createBlogPost,
  getAdminBlogPosts,
  IncompleteBlogTranslationError,
} from "@/lib/services/blog.service";
import { blogPostInputSchema } from "@/lib/validations/blog";

export async function GET() {
  const auth = await requirePermissionApi("BLOGS");
  if (auth instanceof NextResponse) return auth;

  const posts = await getAdminBlogPosts();
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const auth = await requirePermissionApi("BLOGS");
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = blogPostInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const post = await createBlogPost(parsed.data);
    revalidateBlogPages();
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    if (error instanceof IncompleteBlogTranslationError) {
      return NextResponse.json(
        { error: "translation_incomplete", locale: error.locale },
        { status: 400 }
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ error: "duplicate_slug" }, { status: 409 });
    }
    console.error("Blog post creation failed", {
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : "UNKNOWN",
    });
    return NextResponse.json(
      { error: "Unable to create article" },
      { status: 500 }
    );
  }
}
