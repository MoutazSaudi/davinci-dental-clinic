
export const siteConfig = {
  baseUrl: "https://davincidental.org",

  siteName: {
    ar: "دافينشي لطب الأسنان",
    en: "Davinci Dental Clinic",
  },

  defaultTitle: {
    ar: "دافينشي لطب الأسنان — دمشق وأبوظبي",
    en: "Davinci Dental Clinic — Damascus & Abu Dhabi",
  },

  defaultDescription: {
    ar: "دافينشي لطب الأسنان — رعاية متخصصة في تقويم الأسنان وآلام الوجه والمفصل الفكي الصدغي. فرعان في دمشق وأبوظبي.",
    en: "Davinci Dental Clinic — specialized care in orthodontics, orofacial pain and TMJ. Two branches in Damascus and Abu Dhabi.",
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
