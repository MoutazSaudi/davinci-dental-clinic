import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import { Footer } from "@/components/website/Footer";
import { Header } from "@/components/website/Header";
import { LocationSelector } from "@/components/website/LocationSelector";
import { siteConfig } from "@/data/site";
import { localizeClinicLocation } from "@/data/seo";
import { getMessages, locales, type Locale } from "@/lib/i18n";
import { getClinicSettings } from "@/lib/services/clinic-settings.service";

export const dynamic = "force-dynamic";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = locale === "ar" ? "ar" : "en";
  const settings = await getClinicSettings();
  const defaultTitle = localizeClinicLocation(
    siteConfig.defaultTitle[safeLocale],
    safeLocale,
    settings
  );
  const defaultDescription = localizeClinicLocation(
    siteConfig.defaultDescription[safeLocale],
    safeLocale,
    settings
  );

  return {
    metadataBase: new URL(siteConfig.baseUrl),

    title: {
      default: defaultTitle,
      template: `%s | ${siteConfig.siteName[safeLocale]}`,
    },

    description: defaultDescription,

    applicationName: siteConfig.siteName[safeLocale],

    openGraph: {
      type: "website",
      siteName: siteConfig.siteName[safeLocale],
      title: defaultTitle,
      description: defaultDescription,
      locale: siteConfig.ogLocale[safeLocale],
      images: [
        {
          url: "/images/doctors/DrMuhanad.jpeg",
          width: 1200,
          height: 630,
          alt: siteConfig.siteName[safeLocale],
        },
      ],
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
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  const safeLocale: Locale = locale === "ar" ? "ar" : "en";
  const isArabic = safeLocale === "ar";
  const messages = getMessages(safeLocale);
  const settings = await getClinicSettings();
  const localizedAddress = isArabic ? settings.addressAr : settings.addressEn;
  const clinicCountry =
    localizedAddress.split(/[،,]/).pop()?.trim() || settings.countryCode;

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className={`${inter.variable} ${cairo.variable} min-h-screen bg-[#f6f9f8] text-[#172b36]`}
    >
      <LocationSelector
        locale={safeLocale}
        clinicCity={isArabic ? settings.localityAr : settings.localityEn}
        clinicCountry={clinicCountry}
      />
      <Header locale={safeLocale} nav={messages.nav} />

      {children}

      <Footer
        locale={safeLocale}
        settings={settings}
        nav={messages.nav}
      />
    </div>
  );
}
