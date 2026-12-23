import { z } from "zod";

export const serviceRichContentSchema = z.object({
  intro: z.string(),
  sections: z.array(
    z.object({
      heading: z.string(),
      paragraphs: z.array(z.string()),
      bullets: z.array(z.string()),
    })
  ),
  faqs: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  ),
});

export const localizedServiceRichContentSchema = z.object({
  en: serviceRichContentSchema.optional(),
  ar: serviceRichContentSchema.optional(),
});

export type ServiceRichContent = z.infer<typeof serviceRichContentSchema>;
