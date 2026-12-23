import { z } from "zod";

const optionalSocialLink = z.string().trim().nullable()
  .transform((value) => value || null).optional();

export const doctorSchema = z.object({
  slug: z.string().trim().min(1, "Slug is required"),
  name: z.object({
    en: z.string().trim().min(1, "English name is required"),
    ar: z.string().trim().min(1, "Arabic name is required"),
  }),
  specialization: z.object({
    en: z.string().trim().optional(),
    ar: z.string().trim().optional(),
  }),
  bio: z.object({
    en: z.string().trim().optional(),
    ar: z.string().trim().optional(),
  }),
  seoTitle: z.object({
    en: z.string().trim().optional(),
    ar: z.string().trim().optional(),
  }).optional(),
  seoDescription: z.object({
    en: z.string().trim().optional(),
    ar: z.string().trim().optional(),
  }).optional(),
  image: z.string().trim().optional(),
  instagram: optionalSocialLink,
  linkedin: optionalSocialLink,
  sortOrder: z.number().int().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});
