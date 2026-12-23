import prisma from "../prisma";
import type { Locale } from "@/lib/i18n";
import {
  serviceRichContentSchema,
  type ServiceRichContent,
} from "@/lib/validations/service";

export type PublishedService = {
  id: string;
  slug: string;
  image: string;
  category: string;
  categorySlug: string;
  title: string;
  shortDescription: string;
  description: string;
  highlight: string[];
  rich: ServiceRichContent | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
};

function mapPublishedService(
  service: {
    id: string;
    slug: string;
    image: string;
    updatedAt: Date;
    category: {
      slug: string;
      translations: Array<{ locale: string; name: string }>;
    };
    translations: Array<{
      locale: string;
      title: string;
      shortDescription: string | null;
      description: string | null;
      highlights: string[];
      rich: unknown;
      seoTitle: string | null;
      seoDescription: string | null;
    }>;
  },
  locale: Locale
): PublishedService | null {
  const translation = service.translations.find(
    (item) => item.locale === locale
  );
  if (!translation) return null;

  const rich = serviceRichContentSchema.safeParse(translation.rich);

  return {
    id: service.id,
    slug: service.slug,
    image: service.image,
    category:
      service.category.translations.find((item) => item.locale === locale)
        ?.name ?? "",
    categorySlug: service.category.slug,
    title: translation.title,
    shortDescription: translation.shortDescription ?? "",
    description: translation.description ?? "",
    highlight: translation.highlights,
    rich: rich.success ? rich.data : null,
    seoTitle: translation.seoTitle,
    seoDescription: translation.seoDescription,
    updatedAt: service.updatedAt,
  };
}

export async function getPublishedServices(
  locale: Locale
): Promise<PublishedService[]> {
  const services = await prisma.service.findMany({
    where: {
      status: "PUBLISHED",
      translations: { some: { locale } },
    },
    include: {
      category: { include: { translations: { where: { locale } } } },
      translations: { where: { locale } },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return services.flatMap((service) => {
    const mapped = mapPublishedService(service, locale);
    return mapped ? [mapped] : [];
  });
}

export function getServiceCategories(services: PublishedService[]) {
  const categories = new Map<
    string,
    { slug: string; label: string; count: number; image: string }
  >();

  for (const service of services) {
    const existing = categories.get(service.categorySlug);
    if (existing) {
      existing.count += 1;
    } else {
      categories.set(service.categorySlug, {
        slug: service.categorySlug,
        label: service.category,
        count: 1,
        image: service.image,
      });
    }
  }

  return Array.from(categories.values());
}

export async function getServiceBySlug(
  slug: string,
  locale: Locale
): Promise<PublishedService | null> {
  const service = await prisma.service.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      translations: { some: { locale } },
    },
    include: {
      category: { include: { translations: { where: { locale } } } },
      translations: { where: { locale } },
    },
  });

  return service ? mapPublishedService(service, locale) : null;
}

export async function getPublishedServiceLocales(
  slug: string
): Promise<Locale[]> {
  const service = await prisma.service.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { translations: { select: { locale: true } } },
  });

  if (!service) return [];

  return service.translations.flatMap(({ locale }) =>
    locale === "ar" || locale === "en" ? [locale] : []
  );
}
