/**
 * Explicitly seeds development data from the existing mock data.
 * Safe to re-run: existing rows (and any edits made from the dashboard) are not overwritten.
 *
 *   pnpm db:seed
 *
 * Required env: SEED_ADMIN_PASSWORD (min 10 chars). Optional: SEED_ADMIN_USERNAME (default: "admin").
 */
import { PrismaClient } from "@prisma/client";
import { doctorCatalog } from "../src/data/mock/doctors";
import { faqCatalog } from "../src/data/mock/faq";
import { galleryServices } from "../src/data/mock/gallery";
import { createPasswordRecord } from "../src/lib/auth/password";
import { importMockServices } from "./lib/import-services";

const prisma = new PrismaClient();
const LOCALES = ["ar", "en"] as const;

async function seedAdmin() {
  const username =
    process.env.SEED_ADMIN_USERNAME?.trim().toLowerCase() || "admin";
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password) {
    throw new Error("Set SEED_ADMIN_PASSWORD in .env before seeding.");
  }
  if (password.length < 10) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters.");
  }

  await prisma.adminUser.upsert({
    where: { username },
    update: {},
    create: {
      username,
      name: "Admin",
      role: "ADMIN",
      passwordHash: createPasswordRecord(password),
    },
  });
  console.log(`Admin user ready: ${username}`);
}

async function seedDoctors() {
  let order = 0;
  for (const d of doctorCatalog) {
    await prisma.doctor.upsert({
      where: { slug: d.slug },
      update: {},
      create: {
        slug: d.slug,
        image: d.image,
        instagram: d.social?.instagram ?? null,
        linkedin: d.social?.linkedin ?? null,
        sortOrder: order++,
        status: "PUBLISHED",
        publishedAt: new Date(),
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            // The mock data only has one (Arabic) name; it is used for both languages
            // until an English name is entered from the dashboard.
            name: d.name[locale],
            specialization: d.specialization[locale],
            bio: d.bio[locale],
            seoTitle: d.seoTitle?.[locale] ?? null,
            seoDescription: d.seoDescription?.[locale] ?? null,
          })),
        },
      },
    });
  }
  console.log(`Doctors: ${doctorCatalog.length}`);
}

async function seedFaq() {
  if ((await prisma.fAQ.count()) > 0) {
    console.log("FAQ: already has data, skipped");
    return;
  }

  let order = 0;
  for (const item of faqCatalog) {
    await prisma.fAQ.create({
      data: {
        sortOrder: order++,
        status: "PUBLISHED",
        publishedAt: new Date(),
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            question: item.question[locale],
            answer: item.answer[locale],
          })),
        },
      },
    });
  }
  console.log(`FAQ: ${faqCatalog.length}`);
}

async function seedGallery() {
  let order = 0;
  for (const g of galleryServices) {
    const exists = await prisma.galleryAlbum.findUnique({
      where: { slug: g.slug },
    });
    if (exists) {
      order++;
      continue;
    }

    await prisma.galleryAlbum.create({
      data: {
        slug: g.slug,
        sortOrder: order++,
        status: "PUBLISHED",
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            title: g.title[locale],
            category: g.category[locale],
            description: g.description[locale],
          })),
        },
        images: {
          create: g.images.map((url, i) => ({ url, sortOrder: i })),
        },
      },
    });
  }
  console.log(`Gallery albums: ${galleryServices.length}`);
}

async function main() {
  await seedAdmin();
  await importMockServices(prisma);
  await seedDoctors();
  await seedFaq();
  await seedGallery();
  console.log("Seed finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
