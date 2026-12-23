import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";
import {
  blogContentBlocksSchema,
  isPublishableBlogTranslation,
  type BlogPostInput,
  type BlogTranslationInput,
} from "@/lib/validations/blog";

type BlogPostWithTranslations = Prisma.BlogPostGetPayload<{
  include: { translations: true };
}>;

type BlogTranslationRecord = BlogPostWithTranslations["translations"][number];

export type AdminBlogTranslation = {
  locale: Locale;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  featuredImageAlt: string;
  contentBlocks: ReturnType<typeof blogContentBlocksSchema.parse>;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: Date | null;
  seoTitle: string;
  seoDescription: string;
};

export type AdminBlogPost = {
  id: string;
  featuredImage: string | null;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  translations: Record<Locale, AdminBlogTranslation | null>;
};

export type PublishedBlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  featuredImage: string;
  featuredImageAlt: string;
  contentBlocks: ReturnType<typeof blogContentBlocksSchema.parse>;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date;
  updatedAt: Date;
  featured: boolean;
  locales: Locale[];
  alternateSlugs: Partial<Record<Locale, string>>;
};

export class IncompleteBlogTranslationError extends Error {
  constructor(readonly locale: Locale) {
    super(`The ${locale} blog translation is incomplete.`);
    this.name = "IncompleteBlogTranslationError";
  }
}

function getTranslation(
  translations: BlogTranslationRecord[],
  locale: Locale
) {
  return translations.find((translation) => translation.locale === locale) ?? null;
}

function parseContentBlocks(value: Prisma.JsonValue | null) {
  const parsed = blogContentBlocksSchema.safeParse(value ?? []);
  if (!parsed.success) {
    throw new Error("Stored blog content is invalid.");
  }
  return parsed.data;
}

function mapAdminTranslation(
  translation: BlogTranslationRecord | null,
  locale: Locale
): AdminBlogTranslation | null {
  if (!translation) return null;

  return {
    locale,
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt ?? "",
    category: translation.category ?? "",
    author: translation.author ?? "",
    featuredImageAlt: translation.featuredImageAlt ?? "",
    contentBlocks: parseContentBlocks(translation.contentBlocks),
    status: translation.status,
    publishedAt: translation.publishedAt,
    seoTitle: translation.seoTitle ?? "",
    seoDescription: translation.seoDescription ?? "",
  };
}

function mapAdminPost(post: BlogPostWithTranslations): AdminBlogPost {
  return {
    id: post.id,
    featuredImage: post.featuredImage,
    featured: post.featured,
    status: post.status,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    publishedAt: post.publishedAt,
    translations: {
      en: mapAdminTranslation(getTranslation(post.translations, "en"), "en"),
      ar: mapAdminTranslation(getTranslation(post.translations, "ar"), "ar"),
    },
  };
}

function mapPublishedPost(
  post: BlogPostWithTranslations,
  translation: BlogTranslationRecord
): PublishedBlogPost | null {
  const contentBlocks = parseContentBlocks(translation.contentBlocks);
  const fields: BlogTranslationInput = {
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt ?? "",
    category: translation.category ?? "",
    author: translation.author ?? "",
    featuredImageAlt: translation.featuredImageAlt ?? "",
    contentBlocks,
    status: translation.status,
    publishedAt: translation.publishedAt?.toISOString().slice(0, 10) ?? null,
    seoTitle: translation.seoTitle ?? "",
    seoDescription: translation.seoDescription ?? "",
  };

  if (
    post.status !== "PUBLISHED" ||
    translation.status !== "PUBLISHED" ||
    !post.featuredImage ||
    !translation.publishedAt ||
    !isPublishableBlogTranslation(fields, post.featuredImage)
  ) {
    return null;
  }

  const alternateSlugs: Partial<Record<Locale, string>> = {};
  post.translations.forEach((item) => {
    if (
      item.status !== "PUBLISHED" ||
      !item.publishedAt ||
      item.publishedAt > new Date() ||
      !isPublishableBlogTranslation(
        {
          slug: item.slug,
          title: item.title,
          excerpt: item.excerpt ?? "",
          category: item.category ?? "",
          author: item.author ?? "",
          featuredImageAlt: item.featuredImageAlt ?? "",
          contentBlocks: parseContentBlocks(item.contentBlocks),
          status: item.status,
          publishedAt: item.publishedAt.toISOString().slice(0, 10),
          seoTitle: item.seoTitle ?? "",
          seoDescription: item.seoDescription ?? "",
        },
        post.featuredImage
      )
    ) {
      return;
    }
    if (item.locale === "ar" || item.locale === "en") {
      alternateSlugs[item.locale] = item.slug;
    }
  });

  return {
    id: post.id,
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt ?? "",
    category: translation.category ?? "",
    author: translation.author ?? "",
    featuredImage: post.featuredImage,
    featuredImageAlt: translation.featuredImageAlt ?? "",
    contentBlocks,
    seoTitle: translation.seoTitle,
    seoDescription: translation.seoDescription,
    publishedAt: translation.publishedAt,
    updatedAt: post.updatedAt,
    featured: post.featured,
    locales: (["en", "ar"] as const).filter(
      (locale) => alternateSlugs[locale] !== undefined
    ),
    alternateSlugs,
  };
}

function publicTranslationWhere(locale: Locale, now: Date) {
  return {
    locale,
    status: "PUBLISHED" as const,
    publishedAt: { lte: now },
    post: { status: "PUBLISHED" as const },
  };
}

export async function getAdminBlogPosts(): Promise<AdminBlogPost[]> {
  const posts = await prisma.blogPost.findMany({
    include: { translations: true },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
  return posts.map(mapAdminPost);
}

export async function getPublishedBlogPosts(
  locale: Locale,
  page = 1,
  pageSize = 9
): Promise<{ posts: PublishedBlogPost[]; total: number }> {
  const now = new Date();
  const where = publicTranslationWhere(locale, now);
  const [translations, total] = await Promise.all([
    prisma.blogPostTranslation.findMany({
      where,
      include: { post: { include: { translations: true } } },
      orderBy: [
        { post: { featured: "desc" } },
        { publishedAt: "desc" },
        { post: { updatedAt: "desc" } },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPostTranslation.count({ where }),
  ]);

  const posts = translations.flatMap((translation) => {
    const mapped = mapPublishedPost(translation.post, translation);
    return mapped ? [mapped] : [];
  });
  return { posts, total };
}

export async function getLatestPublishedBlogPosts(
  locale: Locale,
  limit = 4
): Promise<PublishedBlogPost[]> {
  const now = new Date();
  const translations = await prisma.blogPostTranslation.findMany({
    where: publicTranslationWhere(locale, now),
    include: { post: { include: { translations: true } } },
    orderBy: [
      { post: { featured: "desc" } },
      { publishedAt: "desc" },
      { post: { updatedAt: "desc" } },
    ],
    take: limit,
  });

  return translations.flatMap((translation) => {
    const mapped = mapPublishedPost(translation.post, translation);
    return mapped ? [mapped] : [];
  });
}

export async function getPublishedBlogPostBySlug(
  locale: Locale,
  slug: string
): Promise<PublishedBlogPost | null> {
  const now = new Date();
  const translation = await prisma.blogPostTranslation.findFirst({
    where: {
      ...publicTranslationWhere(locale, now),
      slug,
    },
    include: {
      post: {
        include: {
          translations: {
            where: {
              status: "PUBLISHED",
              publishedAt: { lte: now },
            },
          },
        },
      },
    },
  });

  return translation ? mapPublishedPost(translation.post, translation) : null;
}

export async function getPublishedBlogAlternatePath(
  locale: Locale,
  slug: string
) {
  const post = await getPublishedBlogPostBySlug(locale, slug);
  if (!post) return null;

  const alternateLocale = locale === "ar" ? "en" : "ar";
  const alternateSlug = post.alternateSlugs[alternateLocale];
  return alternateSlug
    ? `/${alternateLocale}/blog/${alternateSlug}`
    : `/${alternateLocale}/blog`;
}

export async function getRelatedPublishedBlogPosts(
  locale: Locale,
  postId: string,
  category: string,
  limit = 3
): Promise<PublishedBlogPost[]> {
  const now = new Date();
  const where = {
    ...publicTranslationWhere(locale, now),
    postId: { not: postId },
  };
  const translations = await prisma.blogPostTranslation.findMany({
    where: category ? { ...where, category } : where,
    include: { post: { include: { translations: true } } },
    orderBy: [{ publishedAt: "desc" }, { post: { updatedAt: "desc" } }],
    take: limit,
  });
  const related = translations.flatMap((translation) => {
    const mapped = mapPublishedPost(translation.post, translation);
    return mapped ? [mapped] : [];
  });

  if (related.length >= limit) return related;

  const additional = await prisma.blogPostTranslation.findMany({
    where,
    include: { post: { include: { translations: true } } },
    orderBy: [{ publishedAt: "desc" }, { post: { updatedAt: "desc" } }],
    take: limit,
  });
  const seenIds = new Set(related.map((post) => post.id));
  return [
    ...related,
    ...additional.flatMap((translation) => {
      const mapped = mapPublishedPost(translation.post, translation);
      return mapped && !seenIds.has(mapped.id) ? [mapped] : [];
    }),
  ].slice(0, limit);
}

export async function getPublishedBlogSitemapEntries(locale: Locale) {
  const now = new Date();
  const translations = await prisma.blogPostTranslation.findMany({
    where: publicTranslationWhere(locale, now),
    include: { post: { include: { translations: true } } },
    orderBy: { publishedAt: "desc" },
  });

  return translations.flatMap((translation) => {
    const post = mapPublishedPost(translation.post, translation);
    return post
      ? [{ slug: post.slug, lastModified: post.updatedAt }]
      : [];
  });
}

function aggregateStatus(statuses: Array<"DRAFT" | "PUBLISHED" | "ARCHIVED">) {
  if (statuses.includes("PUBLISHED")) return "PUBLISHED" as const;
  if (statuses.includes("DRAFT")) return "DRAFT" as const;
  return "ARCHIVED" as const;
}

function validatePublishedTranslation(
  locale: Locale,
  translation: BlogTranslationInput,
  featuredImage: string | null | undefined
) {
  if (
    translation.status === "PUBLISHED" &&
    !isPublishableBlogTranslation(translation, featuredImage)
  ) {
    throw new IncompleteBlogTranslationError(locale);
  }
}

function translationData(
  translation: BlogTranslationInput,
  existing?: BlogTranslationRecord
) {
  let publishedAt: Date | null;
  if (translation.publishedAt === undefined) {
    publishedAt =
      existing?.publishedAt ??
      (translation.status === "PUBLISHED" ? new Date() : null);
  } else if (translation.publishedAt === null) {
    publishedAt = translation.status === "PUBLISHED" ? new Date() : null;
  } else {
    publishedAt = new Date(`${translation.publishedAt}T00:00:00.000Z`);
  }

  return {
    slug: translation.slug,
    title: translation.title,
    excerpt: translation.excerpt,
    category: translation.category,
    author: translation.author,
    featuredImageAlt: translation.featuredImageAlt,
    contentBlocks: translation.contentBlocks as Prisma.InputJsonValue,
    status: translation.status,
    publishedAt,
    seoTitle: translation.seoTitle || null,
    seoDescription: translation.seoDescription || null,
  };
}

function earliestPublicationDate(
  translations: Array<{ status: string; publishedAt: Date | null }>
) {
  const dates = translations.flatMap((translation) =>
    translation.status === "PUBLISHED" && translation.publishedAt
      ? [translation.publishedAt]
      : []
  );
  return dates.length
    ? new Date(Math.min(...dates.map((date) => date.getTime())))
    : null;
}

export async function createBlogPost(input: BlogPostInput) {
  const featuredImage = input.featuredImage ?? null;
  const translations = (["en", "ar"] as const).flatMap((locale) => {
    const translation = input.translations[locale];
    if (!translation) return [];
    validatePublishedTranslation(locale, translation, featuredImage);
    return [{ locale, data: translationData(translation) }];
  });

  const status = aggregateStatus(
    translations.map(({ data }) => data.status)
  );
  const post = await prisma.blogPost.create({
    data: {
      featuredImage,
      featured: input.featured ?? false,
      status,
      publishedAt: earliestPublicationDate(translations.map(({ data }) => data)),
      translations: {
        create: translations.map(({ locale, data }) => ({
          ...data,
          locale,
        })),
      },
    },
    include: { translations: true },
  });
  return mapAdminPost(post);
}

export async function updateBlogPost(id: string, input: BlogPostInput) {
  return prisma.$transaction(async (transaction) => {
    const current = await transaction.blogPost.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!current) return null;

    const featuredImage =
      input.featuredImage === undefined
        ? current.featuredImage
        : input.featuredImage;
    const locales: Locale[] = ["en", "ar"];

    for (const locale of locales) {
      const translation = input.translations[locale];
      if (!translation) continue;
      validatePublishedTranslation(locale, translation, featuredImage);
      const existing = getTranslation(current.translations, locale) ?? undefined;
      const data = translationData(translation, existing);

      await transaction.blogPostTranslation.upsert({
        where: { postId_locale: { postId: id, locale } },
        create: { ...data, postId: id, locale },
        update: data,
      });
    }

    const translations = await transaction.blogPostTranslation.findMany({
      where: { postId: id },
    });
    for (const translation of translations) {
      if (translation.status !== "PUBLISHED") continue;
      const locale = translation.locale === "ar" ? "ar" : "en";
      const fields: BlogTranslationInput = {
        slug: translation.slug,
        title: translation.title,
        excerpt: translation.excerpt ?? "",
        category: translation.category ?? "",
        author: translation.author ?? "",
        featuredImageAlt: translation.featuredImageAlt ?? "",
        contentBlocks: parseContentBlocks(translation.contentBlocks),
        status: translation.status,
        publishedAt: translation.publishedAt?.toISOString().slice(0, 10) ?? null,
        seoTitle: translation.seoTitle ?? "",
        seoDescription: translation.seoDescription ?? "",
      };
      if (!isPublishableBlogTranslation(fields, featuredImage)) {
        throw new IncompleteBlogTranslationError(locale);
      }
    }

    const status = aggregateStatus(
      translations.map((translation) => translation.status)
    );
    const post = await transaction.blogPost.update({
      where: { id },
      data: {
        ...(input.featuredImage !== undefined ? { featuredImage } : {}),
        ...(input.featured !== undefined ? { featured: input.featured } : {}),
        status,
        publishedAt: earliestPublicationDate(translations),
      },
      include: { translations: true },
    });
    return mapAdminPost(post);
  });
}

export async function deleteBlogPost(id: string) {
  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: { translations: true },
  });
  if (!post) return null;

  await prisma.blogPost.delete({ where: { id } });
  return mapAdminPost(post);
}
