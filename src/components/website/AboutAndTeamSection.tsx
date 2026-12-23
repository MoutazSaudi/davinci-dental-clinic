"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { openLocationSelector } from "@/components/website/LocationSelector";

type Doctor = {
  name: string;
  specialty: string;
  initials: string;
};

type LeadDoctor = {
  name: string;
  specialization: string | null;
  image: string | null;
};

type AboutAndTeamSectionProps = {
  locale: "en" | "ar";
  about?: {
    eyebrow: string;
    title: string;
    description: string;
    stats?: Array<{ value: string; label: string }>;
  };
  doctors?: Doctor[];
  leadDoctor?: LeadDoctor | null;
  doctorProfileHref?: string;
};

const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function AboutAndTeamSection({
  locale,
  leadDoctor,
  doctorProfileHref,
}: AboutAndTeamSectionProps) {
  const isArabic = locale === "ar";

  const lead = {
    name:
      leadDoctor?.name ??
      (isArabic
        ? "الدكتور مهند سعودي"
        : "Dr. Mouhannad Saudi"),

    title:
      leadDoctor?.specialization ??
      (isArabic
        ? "طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي"
        : "Dentist and orthodontic specialist, with specialist training in Orofacial Pain and Temporomandibular Disorders"),

    bio: isArabic
      ? "حاصل على دبلوم في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي من جامعة جنوب كاليفورنيا (USC)، إلى جانب خبرة مهنية في تقويم الأسنان منذ عام 2005."
      : "Holds a diploma in Orofacial Pain and TMJ Disorders from the University of Southern California (USC), alongside professional orthodontic experience since 2005.",

    image:
      leadDoctor?.image ?? "/images/doctors/DrMuhanad.jpeg",

    credential: "DDS · 1998",

    specialties: isArabic
      ? [
          "تقويم الفكين والأسنان",
          "آلام الفم والوجه وTMJ",
        ]
      : [
          "Orthodontics",
          "Orofacial Pain & TMJ",
        ],

    cta: isArabic
      ? "احجز استشارة"
      : "Book a consultation",
  };

  return (
    <section className="overflow-hidden">
      {/* BLOCK 1 — LEAD SPECIALIST */}
      <div className="relative bg-background-soft py-24">
        {/* Decorative subtle circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 start-[-10%] h-[520px] w-[520px] rounded-full bg-gold/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-20%] end-[-5%] h-[420px] w-[420px] rounded-full bg-teal/8 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
            {/* Image column */}
            <motion.div
              initial={{
                opacity: 0,
                x: isArabic ? 30 : -30,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
              }}
              viewport={{
                once: true,
                margin: "-100px",
              }}
              transition={{
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative lg:col-span-5"
            >
              {/* Image with gold frame */}
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[32px] border border-gold/40 bg-mint shadow-[0_30px_80px_rgba(122,28,81,0.18)]">
                <Image
                  src={lead.image}
                  alt={lead.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />

                {/* Soft inner vignette */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"
                />
              </div>

              {/* Credential badge */}
              <motion.div
                initial={{
                  opacity: 0,
                  y: 12,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: 0.4,
                  duration: 0.5,
                }}
                className="absolute -bottom-4 start-8 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-bold tracking-wider text-primary shadow-2xl"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {lead.credential}
              </motion.div>
            </motion.div>

            {/* Content column */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{
                once: true,
                margin: "-100px",
              }}
              className="lg:col-span-7 lg:ps-8"
            >
              {/* Eyebrow */}
              <motion.p
                variants={fadeUp}
                className="text-xs font-bold uppercase tracking-[0.28em] text-gold-dark"
              >
                {isArabic ? "مشرف العيادة" : "Clinic Lead"}
              </motion.p>

              {/* Name */}
              <motion.h2
                variants={fadeUp}
                className="mt-4 text-4xl font-black leading-[1.1] tracking-tight text-primary sm:text-5xl lg:text-6xl"
              >
                {lead.name}
              </motion.h2>

              {/* Title */}
              <motion.p
                variants={fadeUp}
                className="mt-3 text-base font-medium text-teal sm:text-lg"
              >
                {lead.title}
              </motion.p>

              {/* Gold divider */}
              <motion.div
                initial={{
                  width: 0,
                  opacity: 0,
                }}
                whileInView={{
                  width: 80,
                  opacity: 1,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: 0.5,
                  duration: 0.7,
                  ease: "easeOut",
                }}
                className="my-8 h-[3px] rounded-full bg-gold"
              />

              {/* Bio */}
              <motion.p
                variants={fadeUp}
                className="max-w-2xl text-base leading-9 text-foreground-muted"
              >
                {lead.bio}
              </motion.p>

              {/* Specialty pills */}
              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-wrap gap-2.5"
              >
                {lead.specialties.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground-muted shadow-sm transition-all hover:border-teal/50 hover:text-primary"
                  >
                    {tag}
                  </span>
                ))}
              </motion.div>

              {/* Action buttons */}
              <motion.div
                variants={fadeUp}
                className="mt-10 flex flex-wrap items-center gap-3"
              >
                {/* Booking */}
                <Link
                  href={`/${locale}/contact`}
                  className="group inline-flex items-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_10px_30px_rgba(122,28,81,0.25)] transition-all hover:bg-primary-light hover:shadow-[0_14px_40px_rgba(122,28,81,0.35)]"
                >
                  <span>{lead.cta}</span>

                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                    />
                  </svg>
                </Link>

                {/* Doctor profile */}
                {doctorProfileHref && (
                  <Link
                    href={doctorProfileHref}
                    className="inline-flex items-center rounded-full border border-primary px-6 py-3.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
                  >
                    {isArabic
                      ? "الملف المهني للطبيب"
                      : "Doctor's professional profile"}
                  </Link>
                )}

                {/* Reopen location selector */}
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={openLocationSelector}
                  className="inline-flex items-center gap-2 rounded-full border border-teal/40 bg-surface px-6 py-3.5 text-sm font-bold text-teal shadow-sm transition-all hover:border-teal hover:bg-teal/5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                  >
                    <path
                      d="M19 10.1c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <circle
                      cx="12"
                      cy="10"
                      r="2.3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                  </svg>

                  {isArabic
                    ? "اختيار موقع العيادة"
                    : "Choose Clinic Location"}
                </button>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Subtle bottom divider */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"
        />
      </div>
    </section>
  );
}