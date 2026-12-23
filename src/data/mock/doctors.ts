import { type Locale } from "./services";

export interface DoctorItem {
  slug: string;
  name: {
    ar: string;
    en: string;
  };
  specialization: {
    ar: string;
    en: string;
  };
  image: string;
  bio: {
    ar: string;
    en: string;
  };
  seoTitle?: {
    ar: string;
    en: string;
  };
  seoDescription?: {
    ar: string;
    en: string;
  };
  social?: {
    instagram?: string;
    linkedin?: string;
  };
}

export const doctorCatalog: DoctorItem[] = [
  {
    slug: "dr-mouhannad-saudi",
    image: "/images/doctors/DrMuhanad.jpeg",
    name: {
      ar: "الدكتور مهند سعودي",
      en: "Dr. Mouhannad Saudi",
    },
    specialization: {
      ar: "طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي",
      en: "Dentist and orthodontic specialist, with specialist training in Orofacial Pain and Temporomandibular Disorders (TMJ/TMD)",
    },
    bio: {
      ar: `طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي.

## المؤهلات الأكاديمية والتخصصية
- إجازة في طب الأسنان وجراحتها (DDS)، عام 1998.
- ماستر في طب وتقويم الأسنان.
- ماجستير تخصصي في تقويم الفكين والأسنان، جامعة القديس يوسف، لبنان، عام 2005.
- دبلوم في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي (Orofacial Pain & TMJ)، جامعة جنوب كاليفورنيا (USC).
- باحث في التطبيق السريري لاستخدامات الليزر في تسريع علاج تقويم الأسنان، جامعة العلوم الماليزية، عام 2018.

## النشاط الأكاديمي والتدريسي
- أستاذ محاضر في مركز التخصصات الطبية والبورد السوري لتقويم الأسنان.

## العضويات والزمالات
- عضو الجمعية الأمريكية لتقويم الأسنان (AAO).
- عضو الجمعية الإيطالية لتقويم الأسنان.
- زميل المجلس العالمي لتقويم الأسنان (WFO).

## الخبرة المهنية
- خبرة في تقويم الأسنان منذ عام 2005.
- طبيب زائر في المملكة العربية السعودية من 2005 إلى 2009.
- اختصاصي أول تقويم الأسنان في مركز البرازي الطبي، مدينة العين، الإمارات العربية المتحدة، من 2009 إلى 2019.
- اختصاصي أول تقويم الأسنان في عيادة دافينشي للأسنان، أبو ظبي، الإمارات العربية المتحدة، من 2016 وحتى الآن.
- اختصاصي أول تقويم الأسنان في مجموعة بردى الطبية، العين، الإمارات العربية المتحدة، من 2023 وحتى الآن.

## آلام الفم والوجه واضطرابات TMJ وTMD
TMJ هو المفصل الفكي الصدغي نفسه (Temporomandibular Joint)، أما TMD فهو اسم لمجموعة الاضطرابات المرتبطة بالمفصل أو العضلات المحيطة به (Temporomandibular Disorders). يرتبط التدريب التخصصي للدكتور في Orofacial Pain & TMJ بهذا المجال، ولا تعني الأعراض وحدها تشخيصاً محدداً.
- قد تشمل الأعراض طقطقة الفك (Jaw Clicking)، انغلاق الفك (Jaw Locking)، محدودية فتح الفم (Limited Mouth Opening)، وألم الفك أثناء المضغ (Pain While Chewing).
- قد يظهر ألم مفصل الفك (Jaw Joint Pain)، ألم عضلات الفك (Jaw Muscle Pain)، ألم الفك (Jaw Pain)، آلام الوجه (Facial Pain)، والصداع وآلام الوجه (Headaches and Facial Pain).
- قد يرتبط صرير الأسنان (Bruxism) والضغط على الأسنان (Teeth Clenching) ببعض الحالات، لكن تحديد السبب يحتاج إلى تقييم مهني.

## تفاصيل سابقة بحاجة إلى تأكيد
- يذكر محتوى سابق لقب «زميل الأكاديمية الأمريكية لآلام الفم والوجه (AAOP)».
- يذكر محتوى سابق رئاسة قسم تقويم الأسنان منذ 2016؛ السيرة المقدمة حالياً تذكر اختصاصي أول تقويم الأسنان في عيادة دافينشي منذ 2016.
- يصف محتوى سابق تدريب USC بأنه «معتمد» أو مؤرخ بعام 2026؛ لم يرد تاريخ للدبلوم في المعلومات المقدمة حالياً.
- تضمنت نبذة سابقة إشارات إلى آلام الأذن ومشاكل توقف التنفس أثناء النوم؛ لم ترد هذه المجالات ضمن السيرة المقدمة حالياً.`,
      en: `Dentist and orthodontic specialist, with specialist training in Orofacial Pain and Temporomandibular Disorders.

## Academic Qualifications and Specialist Training
- Doctor of Dental Surgery (DDS), 1998.
- Master's in Dental Medicine and Orthodontics.
- Specialist Master's in Orthodontics, Saint Joseph University, Lebanon, 2005.
- Diploma in Orofacial Pain & Temporomandibular Joint (TMJ) Disorders, University of Southern California (USC).
- Researcher in the clinical application of laser use to accelerate orthodontic treatment, University of Science Malaysia, 2018.

## Academic and Teaching Activity
- Lecturer at the Medical Specialties Center and the Syrian Orthodontic Board.

## Professional Memberships and Fellowships
- Member of the American Association of Orthodontists (AAO).
- Member of the Italian Society of Orthodontics.
- Fellow of the World Federation of Orthodontists (WFO).

## Professional Experience
- Practicing orthodontics since 2005.
- Visiting dentist in Saudi Arabia, 2005–2009.
- Senior Orthodontist at Al Barazi Medical Center, Al Ain, UAE, 2009–2019.
- Senior Orthodontist at Da Vinci Dental Clinic, Abu Dhabi, UAE, 2016–present.
- Senior Orthodontist at Barda Medical Group, Al Ain, UAE, 2023–present.

## Orofacial Pain, TMJ and TMD
TMJ means the temporomandibular joint itself. TMD means temporomandibular disorders: a group of conditions involving the joint or surrounding muscles. Dr. Saudi's specialist training in Orofacial Pain & TMJ relates to this field; symptoms alone do not establish a diagnosis.
- Possible symptoms include Jaw Clicking, Jaw Locking, Limited Mouth Opening, and Pain While Chewing.
- Concerns may include Jaw Joint Pain, Jaw Muscle Pain, Jaw Pain, Facial Pain, and Headaches and Facial Pain.
- Bruxism and Teeth Clenching may be associated with some conditions, but a professional assessment is needed to determine the cause.

## Previous Details Pending Confirmation
- Earlier profile copy lists a fellowship of the American Academy of Orofacial Pain (AAOP).
- Earlier profile copy lists a Head of Orthodontics role from 2016; the current supplied biography lists a Senior Orthodontist role at Da Vinci Dental Clinic from 2016.
- Earlier copy calls the USC training “certified” or dates it to 2026; no diploma year was supplied in the current biography.
- An earlier biography mentioned ear pain and sleep apnea; these areas were not included in the currently supplied profile.`,
    },
    seoTitle: {
      ar: "الدكتور مهند سعودي | تقويم الأسنان وTMJ في دمشق",
      en: "Dr. Mouhannad Saudi | Orthodontist & TMJ in Damascus",
    },
    seoDescription: {
      ar: "الدكتور مهند سعودي، طبيب أسنان واختصاصي تقويم الفكين والأسنان، مع تدريب تخصصي في آلام الفم والوجه واضطرابات المفصل الفكي الصدغي (TMJ/TMD) في دمشق.",
      en: "Meet Dr. Mouhannad Saudi, a dentist and orthodontic specialist with specialist training in Orofacial Pain and TMJ disorders (TMD) in Damascus, Syria.",
    },
  },
  {
    slug: "dr-marwan-qattan",
    image: "/images/doctors/DrMroan.jpeg",
    name: {
      ar: "د. مروان قطان",
      en: "Dr. Marwan Qattan",
    },
    specialization: {
      ar: "زميل الكلية الأميركية لزراعة الأسنان منذ عام ١٩٩٨",
      en: "Fellow of the American College of Oral Implantology since 1998",
    },
    bio: {
      ar: "زميل الكلية الأميركية لزراعة الأسنان منذ عام ١٩٩٨، متخصص في زراعة الأسنان والتعويضات السنية المتقدمة.",
      en: "Fellow of the American College of Oral Implantology since 1998, specialized in dental implants and advanced prosthodontics.",
    },
  },
];

export function getDoctorBySlug(locale: Locale, slug: string) {
  const doctor = doctorCatalog.find((d) => d.slug === slug);
  if (!doctor) return undefined;

  return {
    ...doctor,
    specialization: doctor.specialization[locale],
    bio: doctor.bio[locale],
  };
}