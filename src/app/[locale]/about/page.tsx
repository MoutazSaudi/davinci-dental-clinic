import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AboutAndTeamSection } from "@/components/website/AboutAndTeamSection";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { PageHeader } from "@/components/website/PageHeader";
import { TestimonialsAndFAQ } from "@/components/website/TestimonialsAndFAQ";
import { doctorCatalog } from "@/data/mock/doctors";
import { clinicValues } from "@/data/mock/services";
import { siteConfig } from "@/data/site";
import { homeTestimonials } from "@/data/mock/testimonials";
import { locales, type Locale } from "@/lib/i18n";
import { getClinicSettings } from "@/lib/services/clinic-settings.service";
import {
  buildMetadata,
  buildPageJsonLd,
  buildBreadcrumbSchema,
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
  return buildMetadata("about", safeLocale, settings);
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/* ═══════════════════════════════════════════════════
   الصفحة
   ═══════════════════════════════════════════════════ */

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = locale === "ar" ? "ar" : "en";

  if (!locales.includes(safeLocale as Locale)) {
    notFound();
  }

  const isArabic = safeLocale === "ar";
  const L = safeLocale as "ar" | "en";
  const settings = await getClinicSettings();
  const localizedAddress = isArabic ? settings.addressAr : settings.addressEn;
  const clinicCountry =
    localizedAddress.split(/[،,]/).pop()?.trim() || settings.countryCode;

const doctors = doctorCatalog.map((d) => {
  const displayName = d.name[L];
  return {
    name: displayName,
    specialty: d.specialization[L],
    initials: displayName
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
  };
});

  const aboutContent = {
    eyebrow: isArabic ? "عن العيادة" : "About the clinic",
    title: isArabic
      ? "رعاية أسنان تجمع بين الخبرة الأكاديمية والدفء الإنساني."
      : "Dental care combining academic expertise with human warmth.",
    description: isArabic
      ? `تقوم عيادة أمل للأسنان في ${settings.localityAr} على فكرة بسيطة: أن يجد المريض بيئة هادئة، وتشخيصًا واضحًا، وخطة علاج مناسبة. نخدم المرضى من مختلف الأعمار مع الاهتمام بكل خطوة من رحلتهم العلاجية.`
      : `Amal Dental Clinic in ${settings.localityEn} is built around a simple idea: every patient deserves a calm environment, a clear diagnosis, and a suitable treatment plan. We care for patients of all ages throughout their treatment journey.`,
    stats: [
      {
        value: `${doctors.length}+`,
        label: isArabic ? "أطباء متخصصون" : "Specialist doctors",
      },
      {
        value: "30+",
        label: isArabic ? "خدمة علاجية" : "Treatment services",
      },
      {
        value: "1",
        label: isArabic ? `عيادة في ${settings.localityAr}` : `${settings.localityEn} clinic`,
      },
    ],
  };

  /* ═══════════════════════════════════════════════════
     JSON-LD — Auto (Organization/WebSite/WebPage/FAQ) + Extras (branches/founder/rating/breadcrumb)
     ═══════════════════════════════════════════════════ */

  // Founder — Person entity مرتبط بالعيادة
  const founderLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.baseUrl}/#founder`,
    name: isArabic ? "د. مهند سعودي" : "Dr. Mouhannad Saudi",
    jobTitle: isArabic
      ? "طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي"
      : "Dentist and orthodontic specialist, with specialist training in Orofacial Pain and Temporomandibular Disorders",
    worksFor: { "@id": `${siteConfig.baseUrl}/#organization` },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Southern California (USC)",
    },
  };

  // Damascus clinic
  const clinicDamascusLd = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": `${siteConfig.baseUrl}/#damascus-clinic`,
    name: isArabic
      ? `عيادة أمل للأسنان — ${settings.localityAr}`
      : `Amal Dental Clinic — ${settings.localityEn}`,
    parentOrganization: { "@id": `${siteConfig.baseUrl}/#organization` },
    address: {
      "@type": "PostalAddress",
      streetAddress: isArabic ? settings.addressAr : settings.addressEn,
      addressLocality: isArabic ? settings.localityAr : settings.localityEn,
      addressCountry: settings.countryCode,
    },
    telephone: settings.primaryPhone,
    isAcceptingNewPatients: true,
  };

  // AggregateRating (based on reviews displayed)
  const aggregateRatingLd = {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    itemReviewed: { "@id": `${siteConfig.baseUrl}/#organization` },
    ratingValue: "5.0",
    bestRating: "5",
    worstRating: "1",
    reviewCount: homeTestimonials.length,
    reviewAspect: isArabic ? "رعاية الأسنان" : "Dental care",
  };

  // Breadcrumb — يُبنى من seo.ts
  const breadcrumbLd = buildBreadcrumbSchema(safeLocale, [
    { name: isArabic ? "الرئيسية" : "Home", path: "" },
    { name: isArabic ? "من نحن" : "About us", path: "about" },
  ]);

  /* Auto-blocks (Organization + WebSite + WebPage + FAQ) + page-specific extras */
  const jsonLdBlocks = buildPageJsonLd("about", safeLocale, settings, [
    founderLd,
    clinicDamascusLd,
    aggregateRatingLd,
    breadcrumbLd,
  ]);

  return (
    <main
      className="min-h-screen bg-background-soft text-foreground"
      dir={isArabic ? "rtl" : "ltr"}
    >
      {jsonLdBlocks.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="pt-28">
        <Breadcrumbs
          locale={safeLocale as Locale}
          items={[{ label: isArabic ? "من نحن" : "About us" }]}
        />

        <PageHeader
          locale={safeLocale as Locale}
          eyebrow={isArabic ? "عن العيادة" : "About the clinic"}
          title={
            isArabic
              ? "رعاية أسنان هادئة، متينة، ومصممة للثقة."
              : "Calm, trustworthy dental care designed around confidence."
          }
          description={
            isArabic
              ? "نركز على خلق تجربة مريحة وواضحة، مع رعاية قائمة على التقييم المهني والتخطيط الشخصي. هدفنا هو مساعدة المرضى على الشعور بالثقة في كل خطوة من رحلتهم العلاجية."
              : "We focus on a relaxed, clear experience built around professional assessment and personal treatment planning. Our aim is to help patients feel confident at every step of their care journey."
          }
        />

        {/* ═══ About + Lead Specialist + Team ═══ */}
        <AboutAndTeamSection
          locale={L}
          about={aboutContent}
          doctors={doctors}
        />

        {/* ═══ Damascus clinic ═══ */}
        <section className="bg-surface py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal">
                {isArabic ? "موقع العيادة" : "Clinic location"}
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-primary sm:text-4xl lg:text-5xl">
                {isArabic
                  ? `عيادة أمل للأسنان في ${settings.localityAr}`
                  : `Amal Dental Clinic in ${settings.localityEn}`}
              </h2>
              <p className="mt-5 text-base leading-8 text-foreground-muted">
                {isArabic
                  ? `تقع عيادتنا في ${settings.addressAr}، ونقدم خدمات طب الأسنان وتقويم الأسنان وزراعة الأسنان ورعاية المفصل الفكي.`
                  : `Our clinic is located at ${settings.addressEn} and provides dental, orthodontic, implant, and TMJ care.`}
              </p>
            </div>

            <div className="mx-auto mt-14 max-w-3xl">
              <article className="rounded-[32px] border border-border bg-background-soft p-7 shadow-[0_14px_36px_rgba(122,28,81,0.06)] sm:p-9">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {isArabic ? "عيادتنا" : "Our clinic"}
                  </span>
                  <span className="text-sm font-semibold text-foreground-muted">
                    {clinicCountry}
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-black tracking-tight text-primary sm:text-3xl">
                  {isArabic ? "عيادة أمل للأسنان" : "Amal Dental Clinic"}
                </h3>
                <p className="mt-2 text-base font-semibold text-teal">
                  {isArabic ? settings.addressAr : settings.addressEn}
                </p>
                <p className="mt-5 text-sm leading-7 text-foreground-muted">
                  {isArabic
                    ? `نستقبل المرضى في ${settings.localityAr} ونوفر خدمات الأسنان وتقويم الأسنان وزراعة الأسنان وجراحة الفم والوجه والفكين.`
                    : `We see patients in ${settings.localityEn} and provide dental, orthodontic, implant, and oral and maxillofacial surgery services.`}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/${safeLocale}/contact`}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
                  >
                    {isArabic ? "تواصل معنا" : "Contact us"}
                  </Link>
                  <a
                    href={`tel:${settings.primaryPhone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-teal hover:text-teal"
                  >
                    {settings.primaryPhone}
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ═══ Vision & Mission ═══ */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_14px_34px_rgba(122,28,81,0.04)] sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">
                {isArabic ? "رؤيتنا" : "Vision"}
              </p>
              <h3 className="mt-3 text-2xl font-black text-primary">
                {isArabic
                  ? "تحويل تجربة الأسنان إلى تجربة أكثر راحة وثقة."
                  : "To turn dental care into a more comfortable and confident experience."}
              </h3>
              <p className="mt-4 text-base leading-8 text-foreground-muted">
                {isArabic
                  ? "نطمح إلى تقديم رعاية أسنان تسمح للمرضى بالاستمرار في متابعة صحتهم مع راحة نفسية وثقة في القرارات العلاجية."
                  : "We aim to provide a dental care journey that helps patients feel at ease, confident in their decisions, and supported from consultation to aftercare."}
              </p>
            </div>

            <div className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_14px_34px_rgba(122,28,81,0.04)] sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">
                {isArabic ? "مهمتنا" : "Mission"}
              </p>
              <h3 className="mt-3 text-2xl font-black text-primary">
                {isArabic
                  ? "تبسيط الرعاية العلاجية مع احترام كل مريض."
                  : "To make treatment clearer, calmer, and more tailored to every patient."}
              </h3>
              <p className="mt-4 text-base leading-8 text-foreground-muted">
                {isArabic
                  ? "نهدف إلى تقديم رعاية فعالة ومفهومة توازن بين الفن الطبي، وتحليل الحالة، والراحة النفسية للمريض."
                  : "We aim to deliver efficient, understandable care that balances clinical skill, clear communication, and a gentle patient experience."}
              </p>
            </div>
          </div>
        </section>

        {/* ═══ Values ═══ */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">
              {isArabic ? "قيمنا" : "Values"}
            </p>
            <h3 className="mt-2 text-3xl font-black text-primary sm:text-4xl">
              {isArabic
                ? "أساس يُبنى عليه كل قرار طبي."
                : "The foundations behind every clinical decision."}
            </h3>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {clinicValues.map((item) => (
              <article
                key={item.title.en}
                className="group rounded-[26px] border border-border bg-surface p-6 shadow-[0_12px_30px_rgba(122,28,81,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-[0_18px_40px_rgba(122,28,81,0.08)]"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-xl text-teal transition-transform duration-300 group-hover:scale-105">
                  ✦
                </div>
                <h4 className="text-xl font-bold text-primary">
                  {isArabic ? item.title.ar : item.title.en}
                </h4>
                <p className="mt-3 text-sm leading-7 text-foreground-muted">
                  {isArabic ? item.text.ar : item.text.en}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ═══ Testimonials (بدون FAQ) ═══ */}
        <TestimonialsAndFAQ
          locale={L}
          testimonials={homeTestimonials}
          heading={{
            eyebrow: isArabic ? "آراء المرضى" : "Patient stories",
            title: isArabic
              ? "تجارب حقيقية من مرضى العيادة"
              : "Real experiences from our patients",
          }}
        />

        {/* ═══ CTA ═══ */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-primary px-6 py-8 text-center text-white shadow-[0_20px_50px_rgba(122,28,81,0.15)] sm:px-8 lg:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-light">
              {isArabic ? "جاهز للزيارة؟" : "Ready to visit?"}
            </p>
            <h3 className="mt-3 text-3xl font-black sm:text-4xl">
              {isArabic
                ? "دعونا نبدأ بخطوة رعاية مناسبة لك."
                : "Let's begin with a care plan that suits you."}
            </h3>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold">
              <Link
                href={`/${safeLocale}/contact`}
                className="rounded-full bg-white px-5 py-3 text-primary transition hover:bg-background-soft"
              >
                {isArabic ? "تواصل معنا" : "Contact us"}
              </Link>
              <a
                href={`tel:${settings.primaryPhone.replace(/\s/g, "")}`}
                className="rounded-full border border-white/30 px-5 py-3 text-white transition hover:bg-white/10"
              >
                {isArabic ? "اتصل الآن" : "Call now"}
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
