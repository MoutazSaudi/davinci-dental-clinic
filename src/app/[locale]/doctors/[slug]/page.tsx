import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticleCard } from "@/components/website/BlogArticleCard";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { PageHeader } from "@/components/website/PageHeader";
import { siteConfig } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildLocalizedAlternates,
  buildPageUrl,
} from "@/data/seo";
import { locales, type Locale } from "@/lib/i18n";
import { getLatestPublishedBlogPosts } from "@/lib/services/blog.service";
import { getPublishedDoctorBySlug } from "@/lib/services/doctors";
import { getPublishedServices } from "@/lib/services/service.service";

export const dynamic = "force-dynamic";

const doctorServiceSlugs = new Set(["علاجات-تقويم-الأسنان", "اضطراب-tmj"]);

type DoctorBioSection = {
  heading: string | null;
  paragraphs: string[];
  items: string[];
};

function getPublicBioSections(bio: string | null): DoctorBioSection[] {
  if (!bio) return [];

  const sections: DoctorBioSection[] = [];
  let current: DoctorBioSection = {
    heading: null,
    paragraphs: [],
    items: [],
  };

  for (const rawLine of bio.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("## ")) {
      if (/pending confirmation|بحاجة إلى تأكيد/i.test(line)) break;
      if (current.paragraphs.length || current.items.length) {
        sections.push(current);
      }
      current = {
        heading: line.slice(3).trim(),
        paragraphs: [],
        items: [],
      };
    } else if (line.startsWith("- ")) {
      current.items.push(line.slice(2).trim());
    } else {
      current.paragraphs.push(line);
    }
  }

  if (current.paragraphs.length || current.items.length) sections.push(current);
  return sections;
}

function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

function getDoctorImageUrl(image: string | null): string | undefined {
  if (!image) return undefined;
  return image.startsWith("http") ? image : `${siteConfig.baseUrl}${image}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();

  const doctor = await getPublishedDoctorBySlug(slug, localeParam);
  if (!doctor) notFound();

  const title =
    doctor.seoTitle?.trim() ||
    (localeParam === "ar"
      ? "الدكتور مهند سعودي | تقويم الأسنان وTMJ في دمشق"
      : "Dr. Mouhannad Saudi | Orthodontist & TMJ in Damascus");
  const fallbackDescription =
    localeParam === "ar"
      ? "الدكتور مهند سعودي، طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي (TMJ/TMD) في دمشق."
      : "Meet Dr. Mouhannad Saudi, a dentist and orthodontic specialist with specialist training in Orofacial Pain and TMJ disorders (TMD) in Damascus, Syria.";
  const description =
    doctor.seoDescription?.trim() ||
    fallbackDescription;
  const path = `doctors/${slug}`;
  const alternates = buildLocalizedAlternates(
    localeParam,
    path,
    doctor.locales
  );
  const imageUrl = getDoctorImageUrl(doctor.image);

  return {
    title: { absolute: title },
    description,
    keywords:
      localeParam === "ar"
        ? [
            doctor.name,
            "طبيب تقويم أسنان في دمشق",
            "أخصائي تقويم الأسنان",
            "علاج تقويم الأسنان",
            "اضطرابات المفصل الفكي الصدغي",
            "علاج اضطرابات المفصل الفكي الصدغي",
            "طقطقة الفك وألم المفصل",
            "آلام الفك والوجه",
          ]
        : [
            doctor.name,
            "Orthodontist in Damascus",
            "Orthodontic Specialist",
            "Teeth Alignment",
            "Orthodontic Treatment",
            "TMJ Disorders in Damascus",
            "TMD Treatment",
            "Orofacial Pain",
            "Jaw Joint Pain",
          ],
    alternates,
    openGraph: {
      type: "profile",
      title,
      description,
      url: alternates.canonical,
      siteName: siteConfig.siteName[localeParam],
      locale: siteConfig.ogLocale[localeParam],
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                width: 1200,
                height: 630,
                alt: doctor.name,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
    robots: { index: true, follow: true },
  };
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();

  const [doctor, publishedServices, recentBlogPosts] = await Promise.all([
    getPublishedDoctorBySlug(slug, localeParam),
    getPublishedServices(localeParam),
    getLatestPublishedBlogPosts(localeParam, 16),
  ]);
  if (!doctor) notFound();

  const isArabic = localeParam === "ar";
  const imageUrl = getDoctorImageUrl(doctor.image);
  const services = publishedServices.filter(
    (service) =>
      doctorServiceSlugs.has(service.slug) ||
      /orthodont|تقويم الأسنان/i.test(`${service.title} ${service.slug}`) ||
      /tmj|temporomandibular|مفصل الفك/i.test(
        `${service.title} ${service.slug}`
      )
  );
  const bioSections = getPublicBioSections(doctor.bio);
  const faqItems = isArabic
    ? [
        {
          question: "ما الفرق بين TMJ وTMD؟",
          answer:
            "TMJ هو المفصل الفكي الصدغي نفسه، أما TMD فهو اسم لمجموعة الاضطرابات المرتبطة بالمفصل أو العضلات المحيطة به.",
        },
        {
          question: "ما الأعراض التي قد ترتبط باضطرابات TMD؟",
          answer:
            "قد تشمل طقطقة الفك أو انغلاقه، محدودية فتح الفم، ألم الفك أثناء المضغ، ألم المفصل أو عضلات الفك، آلام الوجه والصداع. وقد يرتبط صرير الأسنان والضغط على الأسنان ببعض الحالات؛ لكن هذه الأعراض لا تحدد السبب وحدها.",
        },
        {
          question: "هل تعني هذه الأعراض أن لدي اضطراباً في المفصل؟",
          answer:
            "لا تكفي الأعراض وحدها لتشخيص TMD، وقد تتشابه مع حالات أخرى. يلزم تقييم مهني لتحديد السبب والخطوات المناسبة.",
        },
        {
          question: "على ماذا يعتمد علاج اضطرابات TMD؟",
          answer:
            "تعتمد الخيارات على سبب الأعراض ونتائج التقييم السريري؛ لذلك لا يمكن تحديد علاج مناسب من قائمة الأعراض وحدها.",
        },
      ]
    : [
        {
          question: "What is the difference between TMJ and TMD?",
          answer:
            "TMJ is the temporomandibular joint itself. TMD refers to a group of disorders involving that joint or the surrounding muscles.",
        },
        {
          question: "Which symptoms may be associated with TMD?",
          answer:
            "Possible symptoms include jaw clicking or locking, limited mouth opening, pain while chewing, jaw joint or muscle pain, facial pain, and headaches. Bruxism and teeth clenching may also be associated; these symptoms alone do not identify the cause.",
        },
        {
          question: "Do these symptoms mean that I have a TMJ disorder?",
          answer:
            "Symptoms alone cannot diagnose TMD and may overlap with other conditions. A professional assessment is needed to identify the cause and appropriate next steps.",
        },
        {
          question: "What does TMD treatment depend on?",
          answer:
            "Treatment options depend on the cause of the symptoms and clinical assessment; a symptom list alone cannot determine an appropriate treatment.",
        },
      ];
  const articleTerms = isArabic
    ? /تقويم|tmj|tmd|المفصل الفكي|آلام الفم|آلام الوجه|طقطقة|صرير/i
    : /orthodont|tmj|tmd|temporomandibular|orofacial pain|jaw|bruxism/i;
  const relatedArticles = recentBlogPosts
    .filter((post) =>
      articleTerms.test(
        [
          post.title,
          post.excerpt,
          post.category,
          ...post.contentBlocks.flatMap((block) =>
            "text" in block ? [block.text] : block.type === "list" ? block.items : []
          ),
        ].join(" ")
      )
    )
    .slice(0, 3);
  const profileUrl = buildPageUrl(localeParam, `doctors/${slug}`);
  const socialLinks = [doctor.instagram, doctor.linkedin].filter(
    (value): value is string => Boolean(value)
  );
  const breadcrumb = buildBreadcrumbSchema(localeParam, [
    { name: isArabic ? "الأطباء" : "Doctors", path: "doctors" },
    { name: doctor.name, path: `doctors/${slug}` },
  ]);
  const physician = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${profileUrl}#physician`,
    name: doctor.name,
    ...(doctor.specialization ? { jobTitle: doctor.specialization } : {}),
    ...(doctor.specialization ? { description: doctor.specialization } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    url: profileUrl,
    worksFor: { "@id": `${siteConfig.baseUrl}/#organization` },
    knowsAbout: isArabic
      ? [
          "تقويم الفكين والأسنان",
          "آلام الفم والوجه",
          "المفصل الفكي الصدغي (TMJ)",
          "اضطرابات المفصل الفكي الصدغي (TMD)",
        ]
      : [
          "Orthodontics",
          "Orofacial Pain",
          "Temporomandibular Joint (TMJ)",
          "Temporomandibular Disorders (TMD)",
        ],
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <main
      className="min-h-screen bg-background-soft text-foreground"
      dir={isArabic ? "rtl" : "ltr"}
    >
      {[physician, breadcrumb, faqSchema].map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ))}

      <div className="pt-28">
        <Breadcrumbs
          locale={localeParam}
          items={[
            {
              href: `/${localeParam}/doctors`,
              label: isArabic ? "الأطباء" : "Doctors",
            },
            { label: doctor.name },
          ]}
        />

        <PageHeader
          locale={localeParam}
          eyebrow={isArabic ? "الملف المهني" : "Professional profile"}
          title={doctor.name}
          description={doctor.specialization ?? ""}
        />

        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:px-8">
          <div className="space-y-8">
            {bioSections.map((section, index) => {
              const isExperience =
                /professional experience|الخبرة المهنية/i.test(
                  section.heading ?? ""
                );
              const List = isExperience ? "ol" : "ul";
              return (
                <section
                  key={`${section.heading ?? "introduction"}-${index}`}
                  className={`rounded-[28px] border border-border bg-surface p-6 shadow-[0_12px_30px_rgba(122,28,81,0.04)] sm:p-8 ${
                    section.heading?.includes("TMJ") ||
                    section.heading?.includes("الفكي")
                      ? "border-teal/30 bg-gradient-to-br from-surface to-background-soft"
                      : ""
                  }`}
                >
                  {section.heading ? (
                    <h2 className="text-xl font-bold text-primary sm:text-2xl">
                      {section.heading}
                    </h2>
                  ) : (
                    <p className="text-lg font-semibold leading-8 text-primary sm:text-xl">
                      {section.paragraphs.join(" ")}
                    </p>
                  )}
                  {section.heading &&
                    section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p
                        key={paragraphIndex}
                        className="mt-4 text-base leading-8 text-foreground-muted"
                      >
                        {paragraph}
                      </p>
                    ))}
                  {section.items.length > 0 && (
                      <List
                      className={`mt-5 grid gap-3 ${
                        isExperience ? "grid-cols-1" : "sm:grid-cols-2"
                      }`}
                    >
                      {section.items.map((item, itemIndex) => (
                        <li
                          key={itemIndex}
                          className={`rounded-2xl border border-border bg-background-soft p-4 text-sm leading-7 text-foreground-muted ${
                            isExperience
                              ? "border-s-2 border-s-teal"
                              : ""
                          }`}
                        >
                          {item}
                        </li>
                      ))}
                    </List>
                  )}
                </section>
              );
            })}

            <section className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_12px_30px_rgba(122,28,81,0.04)] sm:p-8">
              <h2 className="text-2xl font-bold text-primary">
                {isArabic
                  ? "أسئلة شائعة عن TMJ وTMD وآلام الفك"
                  : "TMJ, TMD and jaw pain FAQs"}
              </h2>
              <div className="mt-5 space-y-4">
                {faqItems.map(({ question, answer }) => (
                  <article
                    key={question}
                    className="rounded-2xl bg-background-soft p-5"
                  >
                    <h3 className="font-bold text-primary">{question}</h3>
                    <p className="mt-2 text-sm leading-7 text-foreground-muted">
                      {answer}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-[28px] border border-border bg-surface p-6 shadow-[0_12px_30px_rgba(122,28,81,0.04)] sm:p-8">
              <h2 className="text-2xl font-bold text-primary">
                {isArabic
                  ? "خدمات عيادة أمل ذات الصلة"
                  : "Related services at Amal Dental Clinic"}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {services.map((service) => (
                  <article
                    key={service.slug}
                    className="rounded-2xl border border-border p-5"
                  >
                    <h3 className="text-lg font-bold text-primary">
                      {service.title}
                    </h3>
                    {service.shortDescription && (
                      <p className="mt-2 text-sm leading-7 text-foreground-muted">
                        {service.shortDescription}
                      </p>
                    )}
                    <Link
                      href={`/${localeParam}/services/${service.slug}`}
                      className="mt-4 inline-flex font-semibold text-teal underline-offset-4 hover:underline"
                    >
                      {isArabic ? "تفاصيل الخدمة" : "View service"}
                    </Link>
                  </article>
                ))}
                {services.length === 0 && (
                  <Link
                    href={`/${localeParam}/services`}
                    className="font-semibold text-teal underline-offset-4 hover:underline"
                  >
                    {isArabic ? "استعرض جميع خدمات العيادة" : "Browse all clinic services"}
                  </Link>
                )}
              </div>
            </section>

            {relatedArticles.length > 0 && (
              <section className="space-y-5">
                <h2 className="text-2xl font-bold text-primary">
                  {isArabic
                    ? "مقالات مرتبطة بتقويم الأسنان وTMJ"
                    : "Orthodontics and TMJ articles"}
                </h2>
                <div className="grid gap-4">
                  {relatedArticles.map((post) => (
                    <BlogArticleCard
                      key={post.id}
                      post={post}
                      locale={localeParam}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-5">
            {doctor.image && (
              <figure className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-border bg-surface shadow-[0_16px_40px_rgba(122,28,81,0.08)]">
                <Image
                  src={doctor.image}
                  alt={doctor.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-top"
                  priority
                />
              </figure>
            )}
            <div className="rounded-[28px] bg-primary p-6 text-white shadow-[0_16px_40px_rgba(122,28,81,0.12)]">
              <h2 className="text-xl font-bold">
                {isArabic ? "احجز موعدًا" : "Request an appointment"}
              </h2>
              <p className="mt-2 text-sm leading-7 text-white/80">
                {isArabic
                  ? "تواصل مع العيادة لطلب موعد مع الطبيب."
                  : "Contact the clinic to request an appointment with the doctor."}
              </p>
              <Link
                href={`/${localeParam}/contact?doctor=${encodeURIComponent(doctor.slug)}`}
                className="mt-5 inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-primary transition hover:bg-background-soft"
              >
                {isArabic ? "تواصل واحجز" : "Contact and book"}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
