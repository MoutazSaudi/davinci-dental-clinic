import { z } from "zod";

const phone = z.string().trim().refine(
  (value) => value === "" || /^[+\d][\d\s().-]{6,28}$/.test(value),
  "Enter a valid phone number."
);

const optionalHttpsUrl = z.string().trim().max(2048).refine(
  (value) => {
    if (!value) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  },
  "Enter a valid HTTPS URL."
);

function socialProfileUrl(hostnames: string[]) {
  return optionalHttpsUrl.refine(
    (value) => {
      if (!value) return true;
      try {
        return hostnames.includes(new URL(value).hostname);
      } catch {
        return false;
      }
    },
    "Enter a URL for the selected social platform."
  );
}

const whatsappUrl = optionalHttpsUrl.refine((value) => {
  if (!value) return true;
  try {
    return ["wa.me", "api.whatsapp.com", "www.whatsapp.com"].includes(
      new URL(value).hostname
    );
  } catch {
    return false;
  }
}, "Enter a valid WhatsApp URL.");

const googleMapsUrl = optionalHttpsUrl.refine((value) => {
  if (!value) return true;
  try {
    return ["google.com", "www.google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl"].includes(
      new URL(value).hostname
    );
  } catch {
    return false;
  }
}, "Enter a valid Google Maps URL.");

const socialLink = z.object({
  label: z.string().trim().max(60),
  url: optionalHttpsUrl,
}).strict().refine(
  ({ label, url }) => (!label && !url) || (Boolean(label) && Boolean(url)),
  "Provide both a label and URL for each additional social link."
);

export const clinicSettingsSchema = z.object({
  primaryPhone: phone.refine((value) => Boolean(value), "Primary phone is required."),
  additionalPhones: z.array(phone).max(10).transform((values) => values.filter(Boolean)),
  officialEmail: z.string().trim().email().max(254),
  whatsappNumber: phone,
  whatsappLink: whatsappUrl,
  addressAr: z.string().trim().min(1).max(300),
  addressEn: z.string().trim().min(1).max(300),
  streetAddressAr: z.string().trim().min(1).max(200),
  streetAddressEn: z.string().trim().min(1).max(200),
  localityAr: z.string().trim().min(1).max(120),
  localityEn: z.string().trim().min(1).max(120),
  countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
  googleMapsUrl,
  googleMapsEmbedUrl: googleMapsUrl,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  social: z.object({
    facebook: socialProfileUrl([
      "facebook.com",
      "www.facebook.com",
      "m.facebook.com",
      "fb.com",
      "www.fb.com",
    ]),
    instagram: socialProfileUrl(["instagram.com", "www.instagram.com"]),
    youtube: socialProfileUrl([
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtu.be",
    ]),
    other: z.array(socialLink).max(20).transform((links) =>
      links.filter(({ label, url }) => Boolean(label && url))
    ),
  }).strict(),
}).strict();

export type ClinicSettingsData = z.infer<typeof clinicSettingsSchema>;
