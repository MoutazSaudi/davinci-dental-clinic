ALTER TYPE "AdminPermission" ADD VALUE 'BLOGS';

ALTER TABLE "BlogPostTranslation"
ADD COLUMN "slug" TEXT,
ADD COLUMN "contentBlocks" JSONB,
ADD COLUMN "category" TEXT,
ADD COLUMN "author" TEXT,
ADD COLUMN "featuredImageAlt" TEXT,
ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN "publishedAt" TIMESTAMP(3);

UPDATE "BlogPostTranslation" AS translation
SET "slug" = post."slug"
FROM "BlogPost" AS post
WHERE translation."postId" = post."id";

ALTER TABLE "BlogPostTranslation"
ALTER COLUMN "slug" SET NOT NULL;

UPDATE "BlogPostTranslation"
SET "contentBlocks" = jsonb_build_array(
    jsonb_build_object('type', 'paragraph', 'text', "content")
)
WHERE "content" IS NOT NULL
  AND btrim("content") <> '';

ALTER TABLE "BlogPost"
ADD COLUMN "featuredImage" TEXT,
ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;

UPDATE "BlogPost"
SET "status" = 'DRAFT',
    "publishedAt" = NULL;

DROP INDEX "BlogPost_slug_key";
ALTER TABLE "BlogPost" DROP COLUMN "slug";

CREATE UNIQUE INDEX "BlogPostTranslation_locale_slug_key"
ON "BlogPostTranslation"("locale", "slug");

CREATE INDEX "BlogPostTranslation_postId_status_publishedAt_idx"
ON "BlogPostTranslation"("postId", "status", "publishedAt");

CREATE INDEX "BlogPost_featured_status_publishedAt_idx"
ON "BlogPost"("featured", "status", "publishedAt");
