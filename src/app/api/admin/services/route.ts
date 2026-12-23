export const dynamic = "force-dynamic";
export const revalidate = 0;

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requirePermissionApi } from "@/lib/auth";
import { localizedServiceRichContentSchema } from "@/lib/validations/service";

// تعريف نوع الخدمة مع العلاقات لضمان توافق TypeScript
type ServiceWithRelations = Prisma.ServiceGetPayload<{
  include: {
    category: { include: { translations: true } };
    translations: true;
  };
}>;

const localeTextSchema = z.object({
  en: z.string().trim().optional(),
  ar: z.string().trim().optional(),
});

const servicePayloadSchema = z.object({
  slug: z.string().trim().min(1, "Slug is required"),
  image: z.string().trim().min(1, "Image URL is required"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  category: z.object({
    en: z.string().trim().min(1, "English category is required"),
    ar: z.string().trim().optional(),
  }),
  title: z.object({
    en: z.string().trim().min(1, "English title is required"),
    ar: z.string().trim().optional(),
  }),
  shortDescription: localeTextSchema.optional(),
  description: localeTextSchema.optional(),
  seoTitle: localeTextSchema.optional(),
  seoDescription: localeTextSchema.optional(),
  rich: localizedServiceRichContentSchema.optional(),
  highlight: z
    .object({
      en: z.array(z.string()).optional(),
      ar: z.array(z.string()).optional(),
    })
    .optional(),
  sourceUrl: z.string().trim().optional(),
  sourceUrlEn: z.string().trim().optional(),
});

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "service";

const getLocaleText = <T extends { locale: string; name?: string }>(
  items: T[],
  locale: string
) => items.find((entry) => entry.locale === locale)?.name ?? "";

const getServiceTranslation = <T extends { locale: string }>(
  items: T[],
  locale: string
) => items.find((entry) => entry.locale === locale) ?? null;

const serializeService = (service: ServiceWithRelations) => {
  const categoryEn = getLocaleText(service.category.translations, "en");
  const categoryAr = getLocaleText(service.category.translations, "ar");
  const enTranslation = getServiceTranslation(service.translations, "en");
  const arTranslation = getServiceTranslation(service.translations, "ar");

  return {
    slug: service.slug,
    status: service.status,
    category: {
      en: categoryEn,
      ar: categoryAr,
    },
    title: {
      en: enTranslation?.title ?? "",
      ar: arTranslation?.title ?? "",
    },
    shortDescription: {
      en: enTranslation?.shortDescription ?? "",
      ar: arTranslation?.shortDescription ?? "",
    },
    description: {
      en: enTranslation?.description ?? "",
      ar: arTranslation?.description ?? "",
    },
    seoTitle: {
      en: enTranslation?.seoTitle ?? "",
      ar: arTranslation?.seoTitle ?? "",
    },
    seoDescription: {
      en: enTranslation?.seoDescription ?? "",
      ar: arTranslation?.seoDescription ?? "",
    },
    rich: {
      en: enTranslation?.rich ?? null,
      ar: arTranslation?.rich ?? null,
    },
    image: service.image,
    sourceUrl: service.sourceUrl ?? "",
    sourceUrlEn: service.sourceUrlEn ?? "",
    highlight: {
      en: enTranslation?.highlights ?? [],
      ar: arTranslation?.highlights ?? [],
    },
  };
};

function revalidateServicePages(...slugs: string[]) {
  for (const locale of ["en", "ar"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/services`);
    for (const slug of new Set(slugs)) {
      revalidatePath(`/${locale}/services/${slug}`);
    }
  }
  revalidatePath("/sitemap.xml");
}

async function ensureCategory(categoryName: string, localeName?: string) {
  const safeName = categoryName.trim() || "General";
  const slug = slugify(safeName);

  const category = await prisma.serviceCategory.upsert({
    where: { slug },
    update: {},
    create: {
      slug,
      translations: {
        create: [
          { locale: "en", name: safeName },
          ...(localeName && localeName.trim()
            ? [{ locale: "ar", name: localeName.trim() }]
            : []),
        ],
      },
    },
    include: { translations: true },
  });

  const texts = [
    { locale: "en", name: safeName },
    ...(localeName && localeName.trim()
      ? [{ locale: "ar", name: localeName.trim() }]
      : []),
  ];

  for (const text of texts) {
    await prisma.serviceCategoryTranslation.upsert({
      where: {
        categoryId_locale: { categoryId: category.id, locale: text.locale },
      },
      update: { name: text.name },
      create: {
        categoryId: category.id,
        locale: text.locale,
        name: text.name,
      },
    });
  }

  return category;
}

export async function GET(req: Request) {
  const auth = await requirePermissionApi("SERVICES");
  if (auth instanceof NextResponse) return auth;

  const services = await prisma.service.findMany({
    include: {
      category: { include: { translations: true } },
      translations: true,
    },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json(services.map(serializeService));
}

export async function POST(req: Request) {
  const auth = await requirePermissionApi("SERVICES");
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const payload = servicePayloadSchema.parse(body);
    const category = await ensureCategory(
      payload.category.en,
      payload.category.ar
    );
    const slug = payload.slug.trim() || slugify(payload.title.en);
    const translations = (["en", "ar"] as const).flatMap((locale) => {
      const title = payload.title[locale]?.trim();
      if (!title) return [];

      const description = payload.description?.[locale]?.trim() || title;
      const rich = payload.rich?.[locale];

      return [
        {
          locale,
          title,
          shortDescription:
            payload.shortDescription?.[locale]?.trim() || description,
          description,
          highlights: payload.highlight?.[locale] ?? [],
          seoTitle: payload.seoTitle?.[locale]?.trim() || null,
          seoDescription: payload.seoDescription?.[locale]?.trim() || null,
          rich: rich
            ? (rich as Prisma.InputJsonValue)
            : Prisma.DbNull,
        },
      ];
    });
    const status = payload.status ?? "DRAFT";

    const service: ServiceWithRelations = await prisma.service.create({
      data: {
        slug,
        categoryId: category.id,
        image: payload.image,
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        sourceUrl: payload.sourceUrl || null,
        sourceUrlEn: payload.sourceUrlEn || payload.sourceUrl || null,
        translations: {
          create: translations,
        },
      },
      include: {
        category: { include: { translations: true } },
        translations: true,
      },
    });

    revalidateServicePages(service.slug);
    return NextResponse.json(serializeService(service), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create service" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  return PUT(req);
}

export async function PUT(req: Request) {
  const auth = await requirePermissionApi("SERVICES");
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");
    if (!slug)
      return NextResponse.json(
        { error: "Missing service slug" },
        { status: 400 }
      );

    // جلب الخدمة أولاً للتأكد من وجودها والحصول على المعرف
    const existingService = await prisma.service.findUnique({
      where: { slug },
      select: {
        id: true,
        status: true,
        publishedAt: true,
        translations: true,
      },
    });

    if (!existingService) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      );
    }

    const serviceId = existingService.id;

    const body = await req.json();
    const payload = servicePayloadSchema.parse(body);
    const category = await ensureCategory(
      payload.category.en,
      payload.category.ar
    );
    const status = payload.status ?? existingService.status;
    const translationUpserts = (["en", "ar"] as const).flatMap((locale) => {
      const title = payload.title[locale]?.trim();
      if (!title) return [];

      const existingTranslation = existingService.translations.find(
        (translation) => translation.locale === locale
      );
      const descriptionInput = payload.description?.[locale];
      const shortDescriptionInput = payload.shortDescription?.[locale];
      const seoTitleInput = payload.seoTitle?.[locale];
      const seoDescriptionInput = payload.seoDescription?.[locale];
      const highlightInput = payload.highlight?.[locale];
      const richInput = payload.rich?.[locale];
      const description =
        descriptionInput === undefined
          ? existingTranslation?.description ?? null
          : descriptionInput.trim() || null;
      const shortDescription =
        shortDescriptionInput === undefined
          ? existingTranslation?.shortDescription ?? null
          : shortDescriptionInput.trim() || null;
      const update = {
        title,
        shortDescription,
        description,
        highlights: highlightInput ?? existingTranslation?.highlights ?? [],
        seoTitle:
          seoTitleInput === undefined
            ? existingTranslation?.seoTitle ?? null
            : seoTitleInput.trim() || null,
        seoDescription:
          seoDescriptionInput === undefined
            ? existingTranslation?.seoDescription ?? null
            : seoDescriptionInput.trim() || null,
        ...(richInput ? { rich: richInput as Prisma.InputJsonValue } : {}),
      };

      return [
        {
          where: {
            serviceId_locale: { serviceId, locale },
          },
          update,
          create: {
            locale,
            ...update,
            shortDescription: shortDescription ?? title,
            description: description ?? title,
            rich: richInput
              ? (richInput as Prisma.InputJsonValue)
              : Prisma.DbNull,
          },
        },
      ];
    });

    const service: ServiceWithRelations = await prisma.service.update({
      where: { slug },
      data: {
        categoryId: category.id,
        image: payload.image,
        status,
        publishedAt:
          status === "PUBLISHED" && !existingService.publishedAt
            ? new Date()
            : existingService.publishedAt,
        ...(payload.sourceUrl !== undefined
          ? { sourceUrl: payload.sourceUrl || null }
          : {}),
        ...(payload.sourceUrlEn !== undefined ||
        payload.sourceUrl !== undefined
          ? {
              sourceUrlEn:
                payload.sourceUrlEn || payload.sourceUrl || null,
            }
          : {}),
        slug: payload.slug.trim() || slug,
        translations: {
          upsert: translationUpserts,
        },
      },
      include: {
        category: { include: { translations: true } },
        translations: true,
      },
    });

    revalidateServicePages(slug, payload.slug.trim() || slug);
    return NextResponse.json(serializeService(service));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Unable to update service" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requirePermissionApi("SERVICES");
  if (auth instanceof NextResponse) return auth;

  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug)
    return NextResponse.json(
      { error: "Missing service slug" },
      { status: 400 }
    );

  await prisma.service.delete({ where: { slug } }).catch(() => null);
  revalidateServicePages(slug);
  return NextResponse.json({ ok: true });
}