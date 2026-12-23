import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blogContentBlockSchema,
  createBlogSlug,
  isPublishableBlogTranslation,
  type BlogTranslationInput,
} from "../src/lib/validations/blog";
import { validateBlogImageFile } from "../src/lib/validations/blog-image";

const completeTranslation: BlogTranslationInput = {
  slug: "oral-health",
  title: "Oral health",
  excerpt: "A practical overview of daily oral care.",
  category: "Dental care",
  author: "Clinic team",
  featuredImageAlt: "Dental care consultation",
  contentBlocks: [{ type: "paragraph", text: "A readable article body." }],
  status: "PUBLISHED",
  publishedAt: null,
  seoTitle: "",
  seoDescription: "",
};

test("blog slugs retain Arabic letters and normalize punctuation", () => {
  assert.equal(createBlogSlug("  صحة الفم والأسنان  "), "صحة-الفم-والأسنان");
});

test("publishing requires a complete localized translation and cover", () => {
  assert.equal(isPublishableBlogTranslation(completeTranslation, null), false);
  assert.equal(
    isPublishableBlogTranslation(completeTranslation, "/uploads/cover.webp"),
    true
  );
  assert.equal(
    isPublishableBlogTranslation(
      { ...completeTranslation, excerpt: " " },
      "/uploads/cover.webp"
    ),
    false
  );
});

test("blog content links reject executable and protocol-relative URLs", () => {
  assert.equal(
    blogContentBlockSchema.safeParse({
      type: "link",
      text: "Unsafe",
      href: "javascript:alert(1)",
    }).success,
    false
  );
  assert.equal(
    blogContentBlockSchema.safeParse({
      type: "link",
      text: "Unsafe",
      href: "//example.com",
    }).success,
    false
  );
  assert.equal(
    blogContentBlockSchema.safeParse({
      type: "link",
      text: "Unsafe",
      href: "/\\evil.example",
    }).success,
    false
  );
});

test("blog image uploads require a matching safe raster type and signature", async () => {
  const pngSignature = Uint8Array.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  assert.equal(
    await validateBlogImageFile(
      new File([pngSignature], "cover.png", { type: "image/png" })
    ),
    null
  );
  assert.equal(
    await validateBlogImageFile(
      new File(["<script>alert(1)</script>"], "cover.png", {
        type: "image/png",
      })
    ),
    "invalid_image"
  );
  assert.equal(
    await validateBlogImageFile(
      new File(["<script>alert(1)</script>"], "cover.svg", {
        type: "image/svg+xml",
      })
    ),
    "invalid_image"
  );
});
