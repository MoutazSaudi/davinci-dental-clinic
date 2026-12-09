
export const siteConfig = {
  baseUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000",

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

  geo: {
    region: "SY",
    placename: {
      ar: "دمشق",
      en: "Damascus",
    },
    position: "33.5138;36.2765",
    ICBM: "33.5138, 36.2765",
  },
} as const;

const clinicPhoneNumber = "+963 980355907";

export const clinicContactData = {
  phone: clinicPhoneNumber,
  call: clinicPhoneNumber,
  whatsapp: clinicPhoneNumber,
  email: "info.davincidental@gmail.com",

  address: {
    ar: "المزرعة، دمشق، سوريا",
    en: "Al-Mazraa, Damascus, Syria",
  },

  social: {
    facebook: "https://www.facebook.com/mouhannad.saoudi.2025",
    instagram:
      "https://www.instagram.com/davincidamas/",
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
