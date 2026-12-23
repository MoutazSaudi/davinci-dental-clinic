import { Prisma, PrismaClient } from "@prisma/client";
import servicesRichRaw from "../../src/data/mock/services-rich.json";
import { getCategorySlug, serviceCatalog } from "../../src/data/mock/services";

const LOCALES = ["ar", "en"] as const;

type RichByLocale = Record<string, Partial<Record<"ar" | "en", unknown>>>;
const servicesRich = servicesRichRaw as unknown as RichByLocale;

export async function importMockServices(prisma: PrismaClient) {
  const categoryIds = new Map<string, string>();
  let categoryOrder = 0;

  for (const service of serviceCatalog) {
    const slug = getCategorySlug(service.category.en);
    if (categoryIds.has(slug)) continue;

    const translations = LOCALES.map((locale) => ({
      locale,
      name: service.category[locale],
    }));
    const category = await prisma.serviceCategory.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        sortOrder: categoryOrder++,
        translations: { create: translations },
      },
      include: { translations: { select: { locale: true } } },
    });

    categoryIds.set(slug, category.id);
    const existingLocales = new Set(
      category.translations.map((translation) => translation.locale)
    );
    const missingTranslations = translations
      .filter((translation) => !existingLocales.has(translation.locale))
      .map((translation) => ({ ...translation, categoryId: category.id }));

    if (missingTranslations.length > 0) {
      await prisma.serviceCategoryTranslation.createMany({
        data: missingTranslations,
        skipDuplicates: true,
      });
    }
  }

  let order = 0;
  for (const service of serviceCatalog) {
    const rich = servicesRich[service.slug];
    const translations = LOCALES.map((locale) => ({
      locale,
      title: service.title[locale],
      shortDescription: service.shortDescription[locale],
      description: service.description[locale],
      highlights: service.highlight[locale],
      rich: rich?.[locale]
        ? (rich[locale] as Prisma.InputJsonValue)
        : Prisma.DbNull,
    }));

    const existingService = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: {
        slug: service.slug,
        categoryId: categoryIds.get(getCategorySlug(service.category.en))!,
        image: service.image,
        sourceUrl: service.sourceUrl || null,
        sourceUrlEn: service.sourceUrlEn || null,
        sortOrder: order++,
        status: "PUBLISHED",
        publishedAt: new Date(),
        translations: { create: translations },
      },
      include: { translations: { select: { locale: true } } },
    });

    const existingLocales = new Set(
      existingService.translations.map((translation) => translation.locale)
    );
    const missingTranslations = translations
      .filter((translation) => !existingLocales.has(translation.locale))
      .map((translation) => ({
        ...translation,
        serviceId: existingService.id,
      }));

    if (missingTranslations.length > 0) {
      await prisma.serviceTranslation.createMany({
        data: missingTranslations,
        skipDuplicates: true,
      });
    }
  }

  console.log(
    `Services imported: ${serviceCatalog.length}; categories: ${categoryIds.size}`
  );
}
