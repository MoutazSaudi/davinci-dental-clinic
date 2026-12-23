export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedBlogAlternatePath } from "@/lib/services/blog.service";

const querySchema = z.object({
  locale: z.enum(["ar", "en"]),
  slug: z.string().min(1).max(180),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    locale: url.searchParams.get("locale"),
    slug: url.searchParams.get("slug"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const href = await getPublishedBlogAlternatePath(
    parsed.data.locale,
    parsed.data.slug
  );
  return href
    ? NextResponse.json({ href })
    : NextResponse.json({ error: "not_found" }, { status: 404 });
}
