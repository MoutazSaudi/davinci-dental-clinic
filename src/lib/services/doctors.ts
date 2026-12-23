import prisma from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";

export type PublicDoctor = {
  slug: string;
  name: { ar: string; en: string };
  specialization: { ar: string; en: string };
  bio: { ar: string; en: string };
  image: string | null;
  instagram: string | null;
  linkedin: string | null;
  updatedAt: Date;
};

export type PublishedDoctorProfile = {
  slug: string;
  name: string;
  specialization: string | null;
  bio: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  image: string | null;
  instagram: string | null;
  linkedin: string | null;
  locales: Locale[];
  updatedAt: Date;
};

function getDoctorLocales(translations: Array<{ locale: string }>): Locale[] {
  return translations.flatMap(({ locale }) =>
    locale === "ar" || locale === "en" ? [locale] : []
  );
}

function getPublicDoctorBio(bio: string | null) {
  if (!bio) return bio;
  const pendingDetailsIndex = bio.search(
    /^## (?:.*pending confirmation.*|.*بحاجة إلى تأكيد.*)$/im
  );
  return pendingDetailsIndex === -1
    ? bio
    : bio.slice(0, pendingDetailsIndex).trim();
}

export async function getPublishedDoctors(
  locale: Locale
): Promise<PublicDoctor[]> {
  const doctors = await prisma.doctor.findMany({
    where: {
      status: "PUBLISHED",
      translations: { some: { locale } },
    },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });

  return doctors.map((d) => {
    const en = d.translations.find((t) => t.locale === "en");
    const ar = d.translations.find((t) => t.locale === "ar");
    return {
      slug: d.slug,
      name: { en: en?.name ?? "", ar: ar?.name ?? "" },
      specialization: {
        en: en?.specialization ?? "",
        ar: ar?.specialization ?? "",
      },
      bio: {
        en: getPublicDoctorBio(en?.bio ?? null) ?? "",
        ar: getPublicDoctorBio(ar?.bio ?? null) ?? "",
      },
      image: d.image,
      instagram: d.instagram,
      linkedin: d.linkedin,
      updatedAt: d.updatedAt,
    };
  });
}

export async function getPublishedDoctorBySlug(
  slug: string,
  locale: Locale
): Promise<PublishedDoctorProfile | null> {
  const doctor = await prisma.doctor.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      translations: { some: { locale } },
    },
    include: { translations: true },
  });

  if (!doctor) return null;

  const translation = doctor.translations.find(
    (item) => item.locale === locale
  );
  if (!translation) return null;

  return {
    slug: doctor.slug,
    name: translation.name,
    specialization: translation.specialization,
    bio: translation.bio,
    seoTitle: translation.seoTitle,
    seoDescription: translation.seoDescription,
    image: doctor.image,
    instagram: doctor.instagram,
    linkedin: doctor.linkedin,
    locales: getDoctorLocales(doctor.translations),
    updatedAt: doctor.updatedAt,
  };
}