import type { Metadata } from "next";
import type { ClinicSettingsData } from "@/lib/validations/clinic-settings";
import { siteConfig } from "./site";

export type Locale = "ar" | "en";

export type PageKey =
  | "home"
  | "about"
  | "contact"
  | "doctors"
  | "gallery"
  | "services"
  | "orthodontics"
  | "implants"
  | "tmj";

export type LocalizedString = { ar: string; en: string };
export type LocalizedList = { ar: string[]; en: string[] };

export type FaqItem = {
  question: LocalizedString;
  answer: LocalizedString;
};

export type PageSeoEntry = {
  path: string;
  title: LocalizedString;
  description: LocalizedString;
  keywords: LocalizedList;
  ogImage?: string;
  schemaType?:
    | "WebPage"
    | "AboutPage"
    | "ContactPage"
    | "MedicalWebPage"
    | "CollectionPage";
  faqs?: FaqItem[];
};

export const seoDefaults = {
  defaultOgImage: "/images/doctors/DrMuhanad.jpeg",
  defaultOgImageAlt: {
    ar: "عيادة أمل للأسنان — دمشق",
    en: "Amal Dental Clinic — Damascus",
  },
  logoPath: "/amal-logo.png",
} as const;

export const geoData = {
  areaServed: {
    ar: ["سوريا"],
    en: ["Syria"],
  } as LocalizedList,
  openingHours: [
    {
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "10:00",
      closes: "20:00",
    },
    { days: ["Saturday"], opens: "10:00", closes: "18:00" },
  ],
} as const;

export const keywordClusters: Record<
  "orthodontics" | "implants" | "tmj",
  LocalizedList
> = {
  orthodontics: {
    ar: [
      "أفضل طبيب تقويم أسنان في سوريا",
      "أخصائي تقويم أسنان في دمشق",
      "تقويم الأسنان في سوريا",
      "تقويم الأسنان الشفاف",
      "تقويم الأسنان بدون أسلاك",
      "تقويم الأسنان المعدني",
      "تقويم الأسنان للكبار",
      "تقويم الأسنان للأطفال",
      "علاج تزاحم الأسنان",
      "علاج بروز الأسنان",
      "علاج العضة المفتوحة",
      "تصحيح إطباق الأسنان",
      "سعر تقويم الأسنان في سوريا",
      "تكلفة التقويم الشفاف في دمشق",
      "استشارة أخصائي تقويم الأسنان",
      "مدة علاج تقويم الأسنان",
      "تقويم الأسنان مع بروز الفك",
      "تقويم الأسنان ومشاكل المفصل الفكي",
    ],
    en: [
      "best orthodontist in Syria",
      "orthodontist in Damascus",
      "orthodontics in Syria",
      "clear aligners",
      "braces without wires",
      "metal braces",
      "adult orthodontics",
      "kids orthodontics",
      "teeth crowding treatment",
      "teeth protrusion treatment",
      "open bite treatment",
      "bite correction",
      "braces cost in Syria",
      "clear aligners cost in Damascus",
      "orthodontist consultation",
      "orthodontic treatment duration",
      "orthodontics with jaw protrusion",
      "orthodontics and TMJ problems",
    ],
  },
  implants: {
    ar: [
      "زراعة الأسنان في سوريا",
      "أفضل طبيب زراعة أسنان في دمشق",
      "أخصائي زراعة الأسنان",
      "تكلفة زراعة الأسنان في سوريا",
      "سعر زرعة الأسنان",
      "زراعة الأسنان الفورية",
      "زراعة الأسنان بدون عظم",
      "زراعة الأسنان مع ترقيع العظم",
      "تعويض الأسنان المفقودة",
      "زراعة الأسنان للفك الكامل",
      "زراعة الأسنان All-on-4",
      "زراعة الأسنان All-on-6",
      "أفضل أنواع زراعة الأسنان",
      "زراعة الأسنان بعد الخلع",
      "زراعة الأسنان لكبار السن",
      "ألم زراعة الأسنان ومدة الشفاء",
      "زراعة الأسنان الأمامية",
      "تكلفة زراعة الفك الكامل في سوريا",
    ],
    en: [
      "dental implants in Syria",
      "best implant dentist in Damascus",
      "dental implant specialist",
      "dental implant cost in Syria",
      "implant price",
      "immediate implants",
      "implants without bone",
      "implants with bone graft",
      "missing teeth replacement",
      "full arch implants",
      "All-on-4 implants",
      "All-on-6 implants",
      "best dental implant brands",
      "implants after extraction",
      "implants for elderly",
      "implant pain and recovery time",
      "front teeth implants",
      "full mouth implant cost in Syria",
    ],
  },
  tmj: {
    ar: [
      "علاج المفصل الفكي الصدغي",
      "طبيب مفصل الفك في سوريا",
      "علاج طقطقة الفك",
      "علاج ألم الفك",
      "علاج انزلاق غضروف الفك",
      "تقويم الأسنان ومشاكل المفصل الفكي",
    ],
    en: [
      "TMJ treatment",
      "TMJ specialist in Syria",
      "jaw clicking treatment",
      "jaw pain treatment",
      "TMJ disc displacement treatment",
      "orthodontics and TMJ problems",
    ],
  },
};

export const pageSeo: Record<PageKey, PageSeoEntry> = {
  home: {
    path: "",
    schemaType: "WebPage",
    title: {
      ar: "عيادة أمل للأسنان — تقويم وزراعة وعلاج المفصل الفكي | دمشق",
      en: "Amal Dental Clinic — Orthodontics, Implants & TMJ Care | Damascus",
    },
    description: {
      ar: "عيادة أمل للأسنان في دمشق — خدمات تقويم الأسنان للكبار والأطفال، وزراعة الأسنان، وعلاج المفصل الفكي الصدغي. احجز استشارتك.",
      en: "Amal Dental Clinic in Damascus offers orthodontic care for adults and children, dental implants, and TMJ treatment. Book a consultation.",
    },
    keywords: {
      ar: [
        "أفضل طبيب تقويم أسنان في سوريا",
        "أخصائي تقويم أسنان في دمشق",
        "زراعة الأسنان في سوريا",
        "علاج المفصل الفكي الصدغي",
        "عيادة أسنان في دمشق",
        "عيادة أمل للأسنان",
      ],
      en: [
        "best orthodontist in Syria",
        "orthodontist in Damascus",
        "dental implants Syria",
        "TMJ treatment Damascus",
        "dental clinic Damascus",
        "Amal Dental Clinic",
      ],
    },
    faqs: [
      {
        question: {
          ar: "كم تبلغ تكلفة تقويم الأسنان في سوريا؟",
          en: "How much do braces cost in Syria?",
        },
        answer: {
          ar: "تختلف التكلفة حسب نوع التقويم وحالة الأسنان. التقويم المعدني أقل تكلفة من الشفاف. نقدم استشارة أولى لتقييم الحالة وتحديد السعر بدقة.",
          en: "Cost varies by brace type and case complexity. Metal braces are more affordable than clear aligners. We provide an initial consultation for an accurate quote.",
        },
      },
      {
        question: {
          ar: "كم تستغرق مدة علاج تقويم الأسنان؟",
          en: "How long does orthodontic treatment take?",
        },
        answer: {
          ar: "تتراوح المدة عادة بين 12 و24 شهرًا حسب شدة الحالة واستجابة المريض، مع متابعة دورية كل 4–6 أسابيع.",
          en: "Treatment usually lasts 12 to 24 months depending on case severity and response, with follow-ups every 4–6 weeks.",
        },
      },
      {
        question: {
          ar: "هل زراعة الأسنان مؤلمة؟ وكم تستغرق مدة الشفاء؟",
          en: "Are dental implants painful? How long is recovery?",
        },
        answer: {
          ar: "تُجرى زراعة الأسنان تحت تخدير موضعي، لذا لا يشعر المريض بألم أثناء الإجراء. قد يستمر التورم والألم الخفيف بضعة أيام، ويتم الشفاء الكامل خلال 3–6 أشهر لالتحام الزرعة بالعظم.",
          en: "Implants are placed under local anesthesia, so there is no pain during the procedure. Mild swelling may last a few days, with full healing over 3–6 months as the implant fuses with bone.",
        },
      },
    ],
  },

  about: {
    path: "about",
    schemaType: "AboutPage",
    title: {
      ar: "من نحن | عيادة أمل للأسنان — دمشق",
      en: "About Us | Amal Dental Clinic — Damascus",
    },
    description: {
      ar: "عيادة أمل للأسنان في دمشق تقدم رعاية متخصصة في تقويم الأسنان وآلام الوجه والمفصل الفكي الصدغي، مع خبرة أكاديمية من جامعة USC.",
      en: "Amal Dental Clinic in Damascus provides orthodontic, orofacial pain, and TMJ care, supported by academic training from USC.",
    },
    keywords: {
      ar: [
        "عن عيادة أمل للأسنان",
        "عيادة أسنان دمشق",
        "د. مهند سعودي",
        "استشاري TMJ",
        "آلام الوجه",
      ],
      en: [
        "about Amal Dental Clinic",
        "dental clinic Damascus",
        "Dr. Mouhannad Saudi",
        "TMJ specialist",
        "orofacial pain",
      ],
    },
  },

  contact: {
    path: "contact",
    schemaType: "ContactPage",
    title: {
      ar: "تواصل معنا | عيادة أمل للأسنان — دمشق",
      en: "Contact Us | Amal Dental Clinic — Damascus",
    },
    description: {
      ar: "تواصل مع عيادة أمل للأسنان عبر واتساب أو الهاتف أو البريد الإلكتروني أو النموذج المباشر. عيادتنا في المزرعة، دمشق، سوريا.",
      en: "Contact Amal Dental Clinic via WhatsApp, phone, email, or the contact form. Our clinic is in Al-Mazraa, Damascus, Syria.",
    },
    keywords: {
      ar: [
        "تواصل عيادة أسنان",
        "حجز موعد أسنان دمشق",
        "رقم عيادة أمل للأسنان",
        "عيادة أسنان المزرعة",
      ],
      en: [
        "dental clinic contact",
        "book dental appointment Damascus",
        "dental clinic WhatsApp",
        "dental clinic Al-Mazraa",
      ],
    },
  },

  doctors: {
    path: "doctors",
    schemaType: "MedicalWebPage",
    title: {
      ar: "الأطباء | عيادة أمل للأسنان — د. مهند سعودي",
      en: "Doctors | Amal Dental Clinic — Dr. Mouhannad Saudi",
    },
    description: {
      ar: "د. مهند سعودي — أخصائي تقويم الأسنان، وأخصائي آلام الوجه والفكين والمفصل الفكي الصدغي، حاصل على شهادة الاختصاص من جامعة جنوب كاليفورنيا (USC). متخصص في TMJ، الصداع، وآلام الأسنان.",
      en: "Dr. Mouhannad Saudi — Orthodontist and  Orofacial pain & TMJ specialist, with a diploma from the University of Southern California (USC). Specialized in TMJ, headaches, and dental pain.",
    },
    keywords: {
      ar: ["أطباء أسنان دمشق", "د. مهند سعودي", "استشاري TMJ", "آلام الوجه"],
      en: [
        "dental doctors Damascus",
        "Dr. Mouhannad Saudi",
        "TMJ specialist",
        "orofacial pain",
      ],
    },
  },

  gallery: {
    path: "gallery",
    schemaType: "CollectionPage",
    title: {
      ar: "المعرض | عيادة أمل للأسنان — دمشق",
      en: "Gallery | Amal Dental Clinic — Damascus",
    },
    description: {
      ar: "تصفح أمثلة على نتائج علاجات التقويم والابتسامة في عيادة أمل للأسنان في دمشق.",
      en: "Explore representative orthodontic and smile treatment results from Amal Dental Clinic in Damascus.",
    },
    keywords: {
      ar: ["نتائج تقويم أسنان", "قبل وبعد تقويم", "معرض عيادة أسنان"],
      en: ["orthodontic results", "before and after braces", "dental clinic gallery"],
    },
  },

  services: {
    path: "services",
    schemaType: "CollectionPage",
    title: {
      ar: "الخدمات | عيادة أمل للأسنان — دمشق",
      en: "Services | Amal Dental Clinic — Damascus",
    },
    description: {
      ar: "اكتشف مجموعة خدماتنا الشاملة: تقويم الأسنان، زراعة الأسنان، علاج المفصل الفكي الصدغي، تجميل الأسنان، والجراحة.",
      en: "Explore our comprehensive dental services including orthodontics, dental implants, TMJ treatment, cosmetic dentistry, and surgery.",
    },
    keywords: {
      ar: ["خدمات أسنان", "تقويم الأسنان", "زراعة الأسنان", "تجميل الأسنان"],
      en: ["dental services", "orthodontics", "dental implants", "cosmetic dentistry"],
    },
  },

  orthodontics: {
    path: "services/orthodontics",
    schemaType: "MedicalWebPage",
    title: {
      ar: "تقويم الأسنان في سوريا | عيادة أمل للأسنان — دمشق",
      en: "Orthodontics in Syria | Amal Dental Clinic — Damascus",
    },
    description: {
      ar: "أخصائي تقويم أسنان في دمشق. تقويم شفاف، معدني، للكبار والأطفال، علاج تزاحم وبروز الأسنان والعضة المفتوحة. تعرّف على الأسعار والمدة.",
      en: "Orthodontist in Damascus. Clear and metal braces for adults and children, treatment for crowding, protrusion, and open bite. Learn about prices and duration.",
    },
    keywords: keywordClusters.orthodontics,
    faqs: [
      {
        question: {
          ar: "ما الفرق بين التقويم الشفاف والمعدني؟",
          en: "What is the difference between clear aligners and metal braces?",
        },
        answer: {
          ar: "التقويم الشفاف غير مرئي تقريباً وقابل للإزالة، لكنه مناسب للحالات البسيطة والمتوسطة. المعدني أكثر فعالية للحالات المعقدة وأقل تكلفة.",
          en: "Clear aligners are nearly invisible and removable, but are best for mild to moderate cases. Metal braces are more effective for complex cases and less expensive.",
        },
      },
      {
        question: {
          ar: "هل يمكن تركيب تقويم الأسنان للكبار؟",
          en: "Can adults get braces?",
        },
        answer: {
          ar: "نعم، يمكن تركيب التقويم في أي عمر طالما أن اللثة والعظم بحالة سليمة. نحو 30% من مرضى التقويم في العيادة هم من البالغين.",
          en: "Yes, braces can be fitted at any age as long as gums and bone are healthy. About 30% of our orthodontic patients are adults.",
        },
      },
      {
        question: {
          ar: "ما هو سعر تقويم الأسنان في سوريا؟",
          en: "What is the cost of braces in Syria?",
        },
        answer: {
          ar: "يبدأ التقويم المعدني من سعر أقل من الشفاف. التكلفة النهائية تعتمد على نوع التقويم ومدة العلاج. نقدم خطة دفع مرنة بعد الاستشارة الأولى.",
          en: "Metal braces are less expensive than clear aligners. The final cost depends on the type and treatment duration. We offer flexible payment plans after the initial consultation.",
        },
      },
    ],
  },

  implants: {
    path: "services/dental-implants",
    schemaType: "MedicalWebPage",
    title: {
      ar: "زراعة الأسنان في سوريا | All-on-4 وزراعة فورية",
      en: "Dental Implants in Syria | All-on-4 & Immediate Implants",
    },
    description: {
      ar: "زراعة أسنان في دمشق: زراعة فورية، بدون عظم، مع ترقيع، والفك الكامل All-on-4/6. تعرّف على التكلفة ومدة الشفاء.",
      en: "Dental implants in Damascus: immediate, without bone, with grafting, and full-arch All-on-4/6. Learn about cost and recovery time.",
    },
    keywords: keywordClusters.implants,
    faqs: [
      {
        question: {
          ar: "ما تكلفة زراعة الأسنان في سوريا؟",
          en: "What is the cost of dental implants in Syria?",
        },
        answer: {
          ar: "تختلف التكلفة حسب نوع الزرعة والطبيب والحاجة لترقيع عظم. نقدم عرض سعر دقيق بعد الفحص والأشعة.",
          en: "Cost varies by implant brand, surgeon, and need for bone grafting. We provide an accurate quote after examination and imaging.",
        },
      },
      {
        question: {
          ar: "ما الفرق بين All-on-4 وAll-on-6؟",
          en: "What is the difference between All-on-4 and All-on-6?",
        },
        answer: {
          ar: "All-on-4 يستخدم 4 زرعات لدعم فك كامل، بينما All-on-6 يستخدم 6 زرعات لتوزيع أفضل للضغط ومناسب للحالات الأكثر تعقيداً.",
          en: "All-on-4 uses 4 implants to support a full arch, while All-on-6 uses 6 implants for better force distribution and more complex cases.",
        },
      },
    ],
  },

  tmj: {
    path: "services/tmj-treatment",
    schemaType: "MedicalWebPage",
    title: {
      ar: "علاج المفصل الفكي الصدغي في دمشق | عيادة أمل للأسنان",
      en: "TMJ Treatment in Damascus | Amal Dental Clinic",
    },
    description: {
      ar: "تخصص في علاج المفصل الفكي الصدغي، طقطقة الفك، ألم الفك، وانزلاق الغضروف. د. مهند سعودي — خبير USC في آلام الوجه.",
      en: "Specialized TMJ treatment: jaw clicking, jaw pain, and disc displacement. Dr. Mouhannad Saudi — USC-trained orofacial pain expert.",
    },
    keywords: keywordClusters.tmj,
    faqs: [
      {
        question: {
          ar: "ما هي أعراض اضطراب المفصل الفكي الصدغي؟",
          en: "What are the symptoms of TMJ disorder?",
        },
        answer: {
          ar: "طقطقة أو فرقعة عند فتح الفم، ألم في الفك أو الأذن، صداع متكرر، صعوبة في المضغ، وانحراف الفك عند الفتح.",
          en: "Clicking or popping when opening the mouth, jaw or ear pain, recurring headaches, difficulty chewing, and jaw deviation when opening.",
        },
      },
      {
        question: {
          ar: "هل تقويم الأسنان يعالج مشاكل المفصل الفكي؟",
          en: "Does orthodontics treat TMJ problems?",
        },
        answer: {
          ar: "في بعض الحالات نعم، لأن سوء الإطباق قد يساهم في اضطراب المفصل. يتم التقييم من قِبل استشاري TMJ قبل بدء العلاج التقويمي.",
          en: "In some cases yes, as malocclusion can contribute to TMJ disorder. Evaluation by a TMJ specialist is done before starting orthodontic treatment.",
        },
      },
    ],
  },
};

export function buildPageUrl(locale: Locale, path: string): string {
  const [pathWithoutQueryOrHash = ""] = path.split(/[?#]/);
  const clean = pathWithoutQueryOrHash.replace(/^\/+|\/+$/g, "");
  return clean
    ? `${siteConfig.baseUrl}/${locale}/${clean}`
    : `${siteConfig.baseUrl}/${locale}`;
}

export function buildLocalizedAlternates(
  locale: Locale,
  path: string,
  availableLocales: readonly Locale[]
) {
  const languages: Record<string, string> = {};

  for (const availableLocale of availableLocales) {
    languages[siteConfig.hreflang[availableLocale]] = buildPageUrl(
      availableLocale,
      path
    );
  }

  if (availableLocales.includes("en")) {
    languages["x-default"] = buildPageUrl("en", path);
  }

  return {
    canonical: buildPageUrl(locale, path),
    languages,
  };
}

export function localizeClinicLocation(
  value: string,
  locale: Locale,
  settings: ClinicSettingsData
) {
  const configuredCity = locale === "ar" ? "دمشق" : "Damascus";
  const currentCity = locale === "ar" ? settings.localityAr : settings.localityEn;
  return value.replaceAll(configuredCity, currentCity);
}

export function buildMetadata(
  pageKey: PageKey,
  locale: Locale,
  settings: ClinicSettingsData
): Metadata {
  const entry = pageSeo[pageKey];
  const alternates = buildLocalizedAlternates(locale, entry.path, ["ar", "en"]);
  const canonical = alternates.canonical;
  const ogImagePath = entry.ogImage ?? seoDefaults.defaultOgImage;
  const ogImageUrl = `${siteConfig.baseUrl}${ogImagePath}`;
  const title = localizeClinicLocation(entry.title[locale], locale, settings);
  const description = localizeClinicLocation(entry.description[locale], locale, settings);
  const keywords = entry.keywords[locale].map((keyword) =>
    localizeClinicLocation(keyword, locale, settings)
  );

  return {
    title,
    description,
    keywords,
    alternates,
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: siteConfig.siteName[locale],
      locale: siteConfig.ogLocale[locale],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    other: {
      "geo.region": settings.countryCode,
      "geo.placename": locale === "ar" ? settings.localityAr : settings.localityEn,
    },
  };
}

export function buildOrganizationSchema(
  locale: Locale,
  settings: ClinicSettingsData
) {
  const isArabic = locale === "ar";
  const phoneNumbers = [settings.primaryPhone, ...settings.additionalPhones];
  const socialLinks = [
    settings.social.facebook,
    settings.social.instagram,
    settings.social.youtube,
    ...settings.social.other.map(({ url }) => url),
  ].filter((url): url is string => Boolean(url));
  return {
    "@context": "https://schema.org",
    "@type": ["Dentist", "MedicalBusiness", "LocalBusiness"],
    "@id": `${siteConfig.baseUrl}/#organization`,
    name: siteConfig.siteName[locale],
    alternateName: isArabic ? "Amal Dental Clinic" : "عيادة أمل للأسنان",
    url: siteConfig.baseUrl,
    logo: `${siteConfig.baseUrl}${seoDefaults.logoPath}`,
    image: [`${siteConfig.baseUrl}${seoDefaults.defaultOgImage}`],
    telephone: phoneNumbers,
    email: settings.officialEmail,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: isArabic ? settings.addressAr : settings.addressEn,
      addressLocality: isArabic ? settings.localityAr : settings.localityEn,
      addressCountry: settings.countryCode,
    },
    hasMap: settings.googleMapsUrl || undefined,
    areaServed: geoData.areaServed[locale].map((name) => ({
      "@type": "Country",
      name,
    })),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
    medicalSpecialty: [
      "Orthodontic",
      "OralSurgery",
      "Pediatric",
      "CosmeticDentistry",
      "PainMedicine",
      "Periodontic",
      "Endodontic",
    ],
    availableLanguage: ["ar", "en"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: settings.primaryPhone,
        contactType: isArabic ? "خدمة العملاء" : "customer service",
        availableLanguage: ["ar", "en"],
        areaServed: [settings.countryCode],
      },
    ],
    openingHoursSpecification: geoData.openingHours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
  };
}

export function buildWebPageSchema(
  pageKey: PageKey,
  locale: Locale,
  settings: ClinicSettingsData
) {
  const entry = pageSeo[pageKey];
  const url = buildPageUrl(locale, entry.path);
  const isArabic = locale === "ar";
  const title = localizeClinicLocation(entry.title[locale], locale, settings);
  const description = localizeClinicLocation(entry.description[locale], locale, settings);
  return {
    "@context": "https://schema.org",
    "@type": entry.schemaType ?? "WebPage",
    "@id": `${url}/#webpage`,
    url,
    name: title,
    description,
    inLanguage: isArabic ? "ar-SY" : "en-US",
    isPartOf: { "@id": `${siteConfig.baseUrl}/#website` },
    about: { "@id": `${siteConfig.baseUrl}/#organization` },
  };
}

export function buildWebsiteSchema(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.baseUrl}/#website`,
    url: siteConfig.baseUrl,
    name: siteConfig.siteName[locale],
    inLanguage: locale === "ar" ? "ar-SY" : "en-US",
    publisher: { "@id": `${siteConfig.baseUrl}/#organization` },
  };
}

export function buildBreadcrumbSchema(
  locale: Locale,
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: buildPageUrl(locale, item.path),
    })),
  };
}

export function buildFaqSchema(pageKey: PageKey, locale: Locale) {
  const entry = pageSeo[pageKey];
  if (!entry.faqs || entry.faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entry.faqs.map((f) => ({
      "@type": "Question",
      name: f.question[locale],
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer[locale],
      },
    })),
  };
}

export function buildPageJsonLd(
  pageKey: PageKey,
  locale: Locale,
  settings: ClinicSettingsData,
  extra: object[] = [],
) {
  const blocks = [
    buildOrganizationSchema(locale, settings),
    buildWebsiteSchema(locale),
    buildWebPageSchema(pageKey, locale, settings),
    buildFaqSchema(pageKey, locale),
    ...extra,
  ].filter(Boolean);
  return blocks;
}
