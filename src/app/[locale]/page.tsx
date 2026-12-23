import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutAndTeamSection } from "@/components/website/AboutAndTeamSection";
import { BlogAndNewsSection } from "@/components/website/BlogAndNewsSection";
import { FeaturesSection } from "@/components/website/FeaturesSection";
import { HeroSection } from "@/components/website/HeroSection";
import { ServicesOverviewAndWhyUs } from "@/components/website/ServicesOverviewAndWhyUs";
import { SignatureServicesSection } from "@/components/website/SignatureServicesSection";
import { TestimonialsAndFAQ } from "@/components/website/TestimonialsAndFAQ";
import { VideoShowcase } from "@/components/website/VideoShowcase";
import { getActiveVideo } from "@/lib/services/video.service";
import {
  getPublishedServices,
  getServiceCategories,
} from "@/lib/services/service.service";
import { getPublishedDoctorBySlug } from "@/lib/services/doctors";
import { getClinicSettings } from "@/lib/services/clinic-settings.service";
import { getLatestPublishedBlogPosts } from "@/lib/services/blog.service";
import { getPageContent } from "@/data/mock/services";
import { getMessages, locales, type Locale } from "@/lib/i18n";
import { WhatsAppFloat } from "@/components/website/WhatsAppFloat";
import {
  buildMetadata,
  buildPageJsonLd,
  localizeClinicLocation,
} from "@/data/seo";

/* ═══════════════════════════════════════════════════
   SEO — كل شيء من src/data/seo.ts
   ═══════════════════════════════════════════════════ */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = locale === "ar" ? "ar" : "en";
  const settings = await getClinicSettings();
  return buildMetadata("home", safeLocale, settings);
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamic = "force-dynamic";

/* ═══════════════════════════════════════════════════
   الصفحة
   ═══════════════════════════════════════════════════ */

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = locale === "ar" ? "ar" : "en";

  if (!locales.includes(safeLocale as Locale)) {
    notFound();
  }

  const messages = getMessages(safeLocale as Locale);
  const content = getPageContent(safeLocale as Locale);
  const isArabic = safeLocale === "ar";
  const [video, publishedServices, leadDoctor, settings, blogPosts] =
    await Promise.all([
      getActiveVideo(),
      getPublishedServices(safeLocale as Locale),
      getPublishedDoctorBySlug("dr-mouhannad-saudi", safeLocale as Locale),
      getClinicSettings(),
      getLatestPublishedBlogPosts(safeLocale as Locale, 4),
    ]);
  const serviceCategories = getServiceCategories(publishedServices);
  const heroContent = {
    ...content.hero,
    badge: localizeClinicLocation(content.hero.badge, safeLocale, settings),
  };
  const serviceFeatures = publishedServices.slice(0, 6).map((service) => ({
    title: service.title,
    description: service.shortDescription,
  }));

  /* كل كتل JSON-LD تُبنى من seo.ts */
  const jsonLdBlocks = buildPageJsonLd("home", safeLocale, settings);

  return (
    <main
      className="min-h-screen bg-[#f6f9f8] text-[#172b36]"
      dir={isArabic ? "rtl" : "ltr"}
    >
      {jsonLdBlocks.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <HeroSection
        locale={safeLocale as Locale}
        content={heroContent}
        doctor={
          leadDoctor
            ? {
                name: leadDoctor.name,
                specialization: leadDoctor.specialization ?? "",
                image: leadDoctor.image,
                profileHref: `/${safeLocale}/doctors/${leadDoctor.slug}`,
              }
            : undefined
        }
      />

      {/* ===== Video Section ===== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <VideoShowcase
          locale={safeLocale as "ar" | "en"}
          key={video.url}
          src={video.url}
          eyebrow={isArabic ? "تعرف على العيادة" : "Meet the Clinic"}
          title={
            isArabic
              ? `جولة سريعة في عيادة ${settings.localityAr}`
              : "A quick tour of Amal Dental Clinic"
          }
          description={
            isArabic
              ? "شاهد أجواء العيادة، الأجهزة الحديثة، وفريق الأطباء قبل زيارتك."
              : "See the clinic atmosphere, modern equipment, and our team before your visit."
          }
          aspectRatio="9/16"
          autoPlayOnView
        />
      </section>

      <SignatureServicesSection
        locale={safeLocale as Locale}
        categories={serviceCategories}
      />

      <FeaturesSection
        locale={safeLocale as Locale}
        features={serviceFeatures}
      />

      <AboutAndTeamSection
        locale={safeLocale as Locale}
        about={content.about}
        doctors={content.doctors}
        leadDoctor={
          leadDoctor
            ? {
                name: leadDoctor.name,
                specialization: leadDoctor.specialization,
                image: leadDoctor.image,
              }
            : null
        }
        doctorProfileHref={
          leadDoctor ? `/${safeLocale}/doctors/${leadDoctor.slug}` : undefined
        }
      />

      <section id="pricing" className="scroll-mt-28">
        <ServicesOverviewAndWhyUs locale={safeLocale as "ar" | "en"} />
      </section>

      <TestimonialsAndFAQ
        locale={safeLocale as Locale}
        testimonials={content.testimonials}
        faq={content.faq}
      />

      <BlogAndNewsSection locale={safeLocale as Locale} posts={blogPosts} />

      {(settings.whatsappLink || settings.whatsappNumber) && (
        <WhatsAppFloat
          locale={safeLocale as "ar" | "en"}
          phone={settings.whatsappNumber.replace(/\D/g, "")}
          whatsappLink={settings.whatsappLink}
        />
      )}
    </main>
  );
}
