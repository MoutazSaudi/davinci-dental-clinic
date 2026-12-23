import "server-only";
import prisma from "@/lib/prisma";
import { clinicSettingsSchema, type ClinicSettingsData } from "@/lib/validations/clinic-settings";

const SETTINGS_ID = "clinic";

function toSettingsData(record: {
  primaryPhone: string;
  additionalPhones: string[];
  officialEmail: string;
  whatsappNumber: string;
  whatsappLink: string;
  addressAr: string;
  addressEn: string;
  streetAddressAr: string;
  streetAddressEn: string;
  localityAr: string;
  localityEn: string;
  countryCode: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string | null;
  latitude: number;
  longitude: number;
  facebookUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  otherSocialLinks: unknown;
}): ClinicSettingsData {
  return clinicSettingsSchema.parse({
    primaryPhone: record.primaryPhone,
    additionalPhones: record.additionalPhones,
    officialEmail: record.officialEmail,
    whatsappNumber: record.whatsappNumber,
    whatsappLink: record.whatsappLink,
    addressAr: record.addressAr,
    addressEn: record.addressEn,
    streetAddressAr: record.streetAddressAr,
    streetAddressEn: record.streetAddressEn,
    localityAr: record.localityAr,
    localityEn: record.localityEn,
    countryCode: record.countryCode,
    googleMapsUrl: record.googleMapsUrl,
    googleMapsEmbedUrl: record.googleMapsEmbedUrl ?? "",
    latitude: record.latitude,
    longitude: record.longitude,
    social: {
      facebook: record.facebookUrl ?? "",
      instagram: record.instagramUrl ?? "",
      youtube: record.youtubeUrl ?? "",
      other: record.otherSocialLinks,
    },
  });
}

function toDatabaseData(settings: ClinicSettingsData) {
  return {
    primaryPhone: settings.primaryPhone,
    additionalPhones: settings.additionalPhones,
    officialEmail: settings.officialEmail,
    whatsappNumber: settings.whatsappNumber,
    whatsappLink: settings.whatsappLink,
    addressAr: settings.addressAr,
    addressEn: settings.addressEn,
    streetAddressAr: settings.streetAddressAr,
    streetAddressEn: settings.streetAddressEn,
    localityAr: settings.localityAr,
    localityEn: settings.localityEn,
    countryCode: settings.countryCode,
    googleMapsUrl: settings.googleMapsUrl,
    googleMapsEmbedUrl: settings.googleMapsEmbedUrl || null,
    latitude: settings.latitude,
    longitude: settings.longitude,
    facebookUrl: settings.social.facebook || null,
    instagramUrl: settings.social.instagram || null,
    youtubeUrl: settings.social.youtube || null,
    otherSocialLinks: settings.social.other,
  };
}

export async function getClinicSettings(): Promise<ClinicSettingsData> {
  const record = await prisma.clinicSettings.findUnique({ where: { id: SETTINGS_ID } });
  if (!record) {
    throw new Error("Clinic settings are missing. Apply the clinic contact settings migration.");
  }
  return toSettingsData(record);
}

export async function saveClinicSettings(
  input: ClinicSettingsData
): Promise<ClinicSettingsData> {
  const settings = clinicSettingsSchema.parse(input);
  const record = await prisma.clinicSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, ...toDatabaseData(settings) },
    update: toDatabaseData(settings),
  });
  return toSettingsData(record);
}
