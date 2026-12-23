import { z } from "zod";

const imagePathSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (value) =>
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\"),
    "Image URLs must be local paths."
  );

const linkHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((value) => {
    if (
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")
    ) {
      return true;
    }
    if (value.startsWith("#")) return true;

    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Links must use HTTP, HTTPS, or a local path.");

export const blogContentBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    level: z.enum(["h2", "h3"]),
    text: z.string().max(300),
  }),
  z.object({
    type: z.literal("paragraph"),
    text: z.string().max(15000),
  }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean(),
    items: z.array(z.string().max(1000)).max(100),
  }),
  z.object({
    type: z.literal("link"),
    text: z.string().max(1000),
    href: linkHrefSchema,
  }),
  z.object({
    type: z.literal("image"),
    src: z
      .string()
      .max(2048)
      .refine(
        (value) =>
          !value ||
          (value.startsWith("/") &&
            !value.startsWith("//") &&
            !value.includes("\\")),
        "Image URLs must be local paths."
      ),
    alt: z.string().max(500),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string().max(5000),
  }),
  z.object({
    type: z.literal("highlight"),
    text: z.string().max(5000),
  }),
]);

export const blogContentBlocksSchema = z.array(blogContentBlockSchema).max(150);

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(180)
  .regex(
    /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
    "Enter a URL-safe slug."
  );

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  })
  .nullable()
  .optional();

export const blogTranslationInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  excerpt: z.string().trim().max(500),
  category: z.string().trim().max(100),
  author: z.string().trim().max(120),
  featuredImageAlt: z.string().trim().max(500),
  contentBlocks: blogContentBlocksSchema,
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  publishedAt: dateSchema,
  seoTitle: z.string().trim().max(200),
  seoDescription: z.string().trim().max(500),
});

export const blogPostInputSchema = z
  .object({
    featuredImage: imagePathSchema.nullable().optional(),
    featured: z.boolean().optional(),
    translations: z
      .object({
        en: blogTranslationInputSchema.optional(),
        ar: blogTranslationInputSchema.optional(),
      })
      .refine((translations) => Boolean(translations.en || translations.ar), {
        message: "At least one translation is required.",
      }),
  });

export type BlogContentBlock = z.infer<typeof blogContentBlockSchema>;
export type BlogTranslationInput = z.infer<typeof blogTranslationInputSchema>;
export type BlogPostInput = z.infer<typeof blogPostInputSchema>;

export function isPublishableBlogTranslation(
  translation: BlogTranslationInput,
  featuredImage: string | null | undefined
) {
  const hasText = translation.contentBlocks.some((block) => {
    switch (block.type) {
      case "heading":
      case "paragraph":
      case "link":
      case "quote":
      case "highlight":
        return block.text.trim().length > 0;
      case "list":
        return block.items.some((item) => item.trim().length > 0);
      case "image":
        return false;
    }
  });

  return Boolean(
    translation.slug.trim() &&
      translation.title.trim() &&
      translation.excerpt.trim() &&
      translation.category.trim() &&
      translation.author.trim() &&
      featuredImage &&
      translation.featuredImageAlt.trim() &&
      hasText
  );
}

export function createBlogSlug(value: string) {
  return value
    .normalize("NFC")
    .toLocaleLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}
