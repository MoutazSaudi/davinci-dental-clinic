export const dynamic = "force-dynamic";
export const revalidate = 0;

import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { revalidateBlogPages } from "@/lib/blog/revalidate";
import {
  deleteBlogPost,
  IncompleteBlogTranslationError,
  updateBlogPost,
} from "@/lib/services/blog.service";
import { blogPostInputSchema } from "@/lib/validations/blog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requirePermissionApi("BLOGS");
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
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
    const post = await updateBlogPost(id, parsed.data);
    if (!post) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    revalidateBlogPages();
    return NextResponse.json(post);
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
    console.error("Blog post update failed", {
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : "UNKNOWN",
    });
    return NextResponse.json(
      { error: "Unable to update article" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requirePermissionApi("BLOGS");
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  try {
    const post = await deleteBlogPost(id);
    if (!post) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    revalidateBlogPages();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Blog post deletion failed", {
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : "UNKNOWN",
    });
    return NextResponse.json(
      { error: "Unable to delete article" },
      { status: 500 }
    );
  }
}
