
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://drsaudi.org";
const normalizedSiteUrl = new URL(configuredSiteUrl);
normalizedSiteUrl.protocol = "https:";
normalizedSiteUrl.hostname = normalizedSiteUrl.hostname.replace(/^www\./i, "");
normalizedSiteUrl.pathname = normalizedSiteUrl.pathname.replace(/\/+$/, "");
normalizedSiteUrl.search = "";
normalizedSiteUrl.hash = "";

export const siteConfig = {
  baseUrl: normalizedSiteUrl.toString().replace(/\/+$/, ""),

  siteName: {
    ar: "عيادة أمل للأسنان",
    en: "Amal Dental Clinic",
  },

  defaultTitle: {
    ar: "عيادة أمل للأسنان — دمشق",
    en: "Amal Dental Clinic — Damascus",
  },

  defaultDescription: {
    ar: "عيادة أمل للأسنان في دمشق، سوريا. نقدم خدمات تقويم الأسنان وزراعة الأسنان وعلاج المفصل الفكي ورعاية صحة الفم.",
    en: "Amal Dental Clinic in Damascus, Syria, offers orthodontics, dental implants, TMJ care, and general oral health services.",
  },

  ogLocale: {
    ar: "ar_SY",
    en: "en_US",
  },

  hreflang: {
    ar: "ar-SY",
    en: "en",
  },

} as const;

export function getAlternateUrl(
  locale: "ar" | "en",
  path: string
) {
  const clean = path.replace(/^\/(ar|en)/, "");

  return {
    ar: `${siteConfig.baseUrl}/ar${clean}`,
    en: `${siteConfig.baseUrl}/en${clean}`,
  };
}
