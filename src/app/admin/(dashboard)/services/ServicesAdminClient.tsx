"use client";

import React, { useEffect, useState } from "react";
import AdminTable from "../../../../components/admin/AdminTable";
import AdminModal from "../../../../components/admin/AdminModal";
import {
  DynamicForm,
  FormFieldConfig,
} from "../../../../components/admin/DynamicForm";
import { z } from "zod";
import { useAdminT } from "@/app/hooks/useAdminT";
import {
  localizedServiceRichContentSchema,
  serviceRichContentSchema,
  type ServiceRichContent,
} from "@/lib/validations/service";

type ServiceStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
type RichLocale = "en" | "ar";
type LocaleText = { en: string; ar: string };

type AdminService = {
  slug: string;
  status: ServiceStatus;
  title: LocaleText;
  category: LocaleText;
  shortDescription: LocaleText;
  description: LocaleText;
  seoTitle: LocaleText;
  seoDescription: LocaleText;
  image: string;
  rich: Record<RichLocale, unknown | null>;
};

export type ServiceFormValues = {
  slug: string;
  status: ServiceStatus;
  title: LocaleText;
  category: LocaleText;
  shortDescription: LocaleText;
  description: LocaleText;
  seoTitle: LocaleText;
  seoDescription: LocaleText;
  image: string;
};

const RICH_FIELD_CLASS =
  "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-[var(--color-foreground)]";
const RICH_ACTION_CLASS =
  "rounded-md border border-[var(--color-border)] px-2.5 py-1.5 text-sm hover:bg-[var(--color-background-soft)] disabled:cursor-not-allowed disabled:opacity-50";

function emptyRichContent(): ServiceRichContent {
  return { intro: "", sections: [], faqs: [] };
}

function readRichContent(value: unknown): ServiceRichContent {
  const parsed = serviceRichContentSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyRichContent();
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) return items;

  const reordered = [...items];
  [reordered[index], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[index],
  ];
  return reordered;
}

export default function ServicesAdminClient() {
  const [items, setItems] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminService | null>(null);
  const [open, setOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState("");
  const [richDraft, setRichDraft] = useState<Record<RichLocale, ServiceRichContent>>({
    en: emptyRichContent(),
    ar: emptyRichContent(),
  });
  const [richDirtyLocales, setRichDirtyLocales] = useState<Set<RichLocale>>(
    () => new Set()
  );
  const [richError, setRichError] = useState("");
  const [saveError, setSaveError] = useState("");
  const { t } = useAdminT();

  // Schema built inside the component so messages use the active locale
  const serviceSchema = z.object({
    slug: z.string().min(2, t.services.errorSlug),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
    title: z.object({
      en: z.string().min(2, t.services.errorTitleEn),
      ar: z.string(),
    }),
    category: z.object({
      en: z.string().min(2, t.services.errorCategoryEn),
      ar: z.string(),
    }),
    shortDescription: z.object({ en: z.string(), ar: z.string() }),
    description: z.object({ en: z.string(), ar: z.string() }),
    seoTitle: z.object({ en: z.string(), ar: z.string() }),
    seoDescription: z.object({ en: z.string(), ar: z.string() }),
    image: z.string().min(1, t.services.errorImageUrl),
  });

  const serviceFields: FormFieldConfig<ServiceFormValues>[] = [
    {
      name: "slug",
      label: t.services.slugLabel,
      type: "text",
      placeholder: t.services.slugPlaceholder,
    },
    {
      name: "status",
      label: t.services.statusLabel,
      type: "select",
      options: [
        { label: t.services.statusDraft, value: "DRAFT" },
        { label: t.services.statusPublished, value: "PUBLISHED" },
        { label: t.services.statusArchived, value: "ARCHIVED" },
      ],
    },
    {
      name: "title.en",
      label: t.services.titleEnLabel,
      type: "text",
      placeholder: t.services.titleEnPlaceholder,
    },
    {
      name: "title.ar",
      label: t.services.titleArLabel,
      type: "text",
    },
    {
      name: "category.en",
      label: t.services.categoryEnLabel,
      type: "text",
      placeholder: t.services.categoryEnPlaceholder,
    },
    {
      name: "category.ar",
      label: t.services.categoryArLabel,
      type: "text",
    },
    {
      name: "shortDescription.en",
      label: t.services.shortDescriptionEnLabel,
      type: "textarea",
    },
    {
      name: "shortDescription.ar",
      label: t.services.shortDescriptionArLabel,
      type: "textarea",
    },
    {
      name: "description.en",
      label: t.services.descriptionEnLabel,
      type: "textarea",
    },
    {
      name: "description.ar",
      label: t.services.descriptionArLabel,
      type: "textarea",
    },
    {
      name: "seoTitle.en",
      label: t.services.seoTitleEnLabel,
      type: "text",
    },
    {
      name: "seoTitle.ar",
      label: t.services.seoTitleArLabel,
      type: "text",
    },
    {
      name: "seoDescription.en",
      label: t.services.seoDescriptionEnLabel,
      type: "textarea",
    },
    {
      name: "seoDescription.ar",
      label: t.services.seoDescriptionArLabel,
      type: "textarea",
    },
    {
      name: "image",
      label: t.services.imageUrlLabel,
      type: "text",
      placeholder: t.services.imageUrlPlaceholder,
    },
  ];

  useEffect(() => {
    void bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPendingImage(selected?.image || "");
  }, [selected, open]);

  useEffect(() => {
    if (!open) return;

    setRichDraft({
      en: readRichContent(selected?.rich?.en),
      ar: readRichContent(selected?.rich?.ar),
    });
    setRichDirtyLocales(new Set());
    setRichError("");
    setSaveError("");
  }, [selected, open]);

  async function bootstrap() {
    setLoading(true);
    await refresh();
    setLoading(false);
  }

  async function refresh() {
    const res = await fetch("/api/admin/services");
    const data = await res.json();
    setItems(Array.isArray(data) ? data : []);
  }

  async function uploadImage(file: File | null) {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      alert(t.services.imageUploadFailed);
      return;
    }

    const data = await res.json();
    setPendingImage(data.url || "");
  }

  async function handleCreate(
    data: ServiceFormValues,
    rich: Partial<Record<RichLocale, ServiceRichContent>>
  ) {
    const response = await fetch("/api/admin/services", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        image: pendingImage || data.image,
        rich,
      }),
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) {
      setSaveError(t.services.errorSaveFailed);
      return;
    }

    setOpen(false);
    setSelected(null);
    setPendingImage("");
    await refresh();
  }

  async function handleUpdate(
    data: ServiceFormValues,
    rich: Partial<Record<RichLocale, ServiceRichContent>>
  ) {
    const response = await fetch(
      `/api/admin/services?slug=${encodeURIComponent(selected?.slug || "")}`,
      {
        method: "PUT",
        body: JSON.stringify({
          ...data,
          image: pendingImage || data.image,
          rich,
        }),
        headers: { "Content-Type": "application/json" },
      }
    );
    if (!response.ok) {
      setSaveError(t.services.errorSaveFailed);
      return;
    }

    setSelected(null);
    setOpen(false);
    setPendingImage("");
    await refresh();
  }

  async function handleDelete(slug: string) {
    if (!confirm(t.services.deleteConfirm)) return;
    await fetch(`/api/admin/services?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    await refresh();
  }

  async function handleSubmitForm(data: ServiceFormValues) {
    const rich: Partial<Record<RichLocale, ServiceRichContent>> = {};
    for (const locale of richDirtyLocales) {
      rich[locale] = richDraft[locale];
    }

    const validatedRich = localizedServiceRichContentSchema.safeParse(rich);
    if (!validatedRich.success) {
      setRichError(t.services.errorRichContent);
      return;
    }

    setRichError("");
    if (selected) {
      await handleUpdate(data, validatedRich.data);
    } else {
      await handleCreate(data, validatedRich.data);
    }
  }

  function updateRichContent(
    locale: RichLocale,
    update: (current: ServiceRichContent) => ServiceRichContent
  ) {
    setRichDraft((current) => ({
      ...current,
      [locale]: update(current[locale]),
    }));
    setRichDirtyLocales((current) => new Set(current).add(locale));
    setRichError("");
    setSaveError("");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--color-foreground)]">
            {t.services.title}
          </h2>
          <p className="text-sm text-[var(--color-foreground-muted)]">
            {t.services.totalServices}: {items.length}
          </p>
        </div>
        <button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
          className="py-2 px-4 text-white font-medium rounded-lg hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          {t.services.newService}
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border p-8 text-center text-sm text-[var(--color-foreground-muted)]">
          {t.services.loading}
        </div>
      ) : (
        <AdminTable<AdminService>
          items={items}
          pageSize={8}
          emptyMessage={t.services.empty}
          headers={
            <tr>
              <th className="p-3 text-start">{t.common.slug}</th>
              <th className="p-3 text-start">{t.services.categoryEnLabel}</th>
              <th className="p-3 text-start">{t.services.titleEnLabel}</th>
              <th className="p-3 text-start">{t.services.statusLabel}</th>
              <th className="p-3 text-start">{t.services.image}</th>
              <th className="p-3 text-start">{t.common.actions}</th>
            </tr>
          }
          renderRow={(s) => (
            <>
              <td className="p-3 align-middle font-mono text-xs">{s.slug}</td>
              <td className="p-3 align-middle">{s.category.en}</td>
              <td className="p-3 align-middle font-medium">{s.title.en}</td>
              <td className="p-3 align-middle">
                {s.status === "PUBLISHED"
                  ? t.services.statusPublished
                  : s.status === "ARCHIVED"
                    ? t.services.statusArchived
                    : t.services.statusDraft}
              </td>
              <td className="p-3 align-middle">
                <img
                  src={s.image}
                  alt={s.title.en}
                  className="w-20 h-12 object-cover rounded border border-[var(--color-border)]"
                />
              </td>
              <td className="p-3 align-middle">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelected(s);
                      setOpen(true);
                    }}
                    className="py-1.5 px-3 border rounded-md text-xs font-medium hover:bg-[var(--color-background-soft)] transition-colors"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-foreground)",
                    }}
                  >
                    {t.common.edit}
                  </button>
                  <button
                    onClick={() => handleDelete(s.slug)}
                    className="py-1.5 px-3 border border-red-200 text-red-600 rounded-md text-xs font-medium hover:bg-red-50 transition-colors dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/30"
                  >
                    {t.common.delete}
                  </button>
                </div>
              </td>
            </>
          )}
        />
      )}

      <AdminModal
        open={open}
        title={selected ? t.services.formTitleEdit : t.services.formTitleNew}
        onClose={() => {
          setOpen(false);
          setSelected(null);
          setPendingImage("");
        }}
      >
        <section className="mb-6 space-y-5 rounded-xl border border-[var(--color-border)] p-4">
          <div>
            <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
              {t.services.richContentTitle}
            </h3>
            <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
              {t.services.richContentDescription}
            </p>
          </div>

          {(["en", "ar"] as const).map((locale) => {
            const content = richDraft[locale];
            const existingRich = selected?.rich?.[locale];
            const hasUnsupportedExistingContent =
              existingRich != null &&
              !serviceRichContentSchema.safeParse(existingRich).success;

            return (
              <fieldset
                key={locale}
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="space-y-5 rounded-lg border border-[var(--color-border)] p-4"
              >
                <legend className="px-2 font-semibold text-[var(--color-foreground)]">
                  {locale === "en"
                    ? t.services.richEnglishLabel
                    : t.services.richArabicLabel}
                </legend>

                {hasUnsupportedExistingContent && (
                  <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                    {t.services.richFormatWarning}
                  </p>
                )}

                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  {t.services.richIntroLabel}
                  <textarea
                    rows={3}
                    className={RICH_FIELD_CLASS}
                    value={content.intro}
                    onChange={(event) =>
                      updateRichContent(locale, (current) => ({
                        ...current,
                        intro: event.target.value,
                      }))
                    }
                  />
                </label>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">
                      {t.services.richSectionsLabel}
                    </h4>
                    <button
                      type="button"
                      className={RICH_ACTION_CLASS}
                      onClick={() =>
                        updateRichContent(locale, (current) => ({
                          ...current,
                          sections: [
                            ...current.sections,
                            { heading: "", paragraphs: [], bullets: [] },
                          ],
                        }))
                      }
                    >
                      {t.services.richAddSection}
                    </button>
                  </div>

                  {content.sections.map((section, sectionIndex) => (
                    <article
                      key={sectionIndex}
                      className="space-y-4 rounded-lg border border-[var(--color-border)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">
                          {t.services.richSectionLabel} {sectionIndex + 1}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            aria-label={t.services.moveUp}
                            disabled={sectionIndex === 0}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                sections: moveItem(
                                  current.sections,
                                  sectionIndex,
                                  -1
                                ),
                              }))
                            }
                          >
                            {t.services.moveUp}
                          </button>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            aria-label={t.services.moveDown}
                            disabled={
                              sectionIndex === content.sections.length - 1
                            }
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                sections: moveItem(
                                  current.sections,
                                  sectionIndex,
                                  1
                                ),
                              }))
                            }
                          >
                            {t.services.moveDown}
                          </button>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                sections: current.sections.filter(
                                  (_, index) => index !== sectionIndex
                                ),
                              }))
                            }
                          >
                            {t.services.remove}
                          </button>
                        </div>
                      </div>

                      <label className="flex flex-col gap-1.5 text-sm font-medium">
                        {t.services.richSectionHeadingLabel}
                        <input
                          className={RICH_FIELD_CLASS}
                          value={section.heading}
                          onChange={(event) =>
                            updateRichContent(locale, (current) => ({
                              ...current,
                              sections: current.sections.map((item, index) =>
                                index === sectionIndex
                                  ? { ...item, heading: event.target.value }
                                  : item
                              ),
                            }))
                          }
                        />
                      </label>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <h5 className="text-sm font-semibold">
                            {t.services.richParagraphsLabel}
                          </h5>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                sections: current.sections.map((item, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...item,
                                        paragraphs: [...item.paragraphs, ""],
                                      }
                                    : item
                                ),
                              }))
                            }
                          >
                            {t.services.richAddParagraph}
                          </button>
                        </div>
                        {section.paragraphs.map((paragraph, paragraphIndex) => (
                          <div
                            key={paragraphIndex}
                            className="flex items-start gap-2"
                          >
                            <textarea
                              rows={3}
                              aria-label={`${t.services.richParagraphsLabel} ${paragraphIndex + 1}`}
                              className={RICH_FIELD_CLASS}
                              value={paragraph}
                              onChange={(event) =>
                                updateRichContent(locale, (current) => ({
                                  ...current,
                                  sections: current.sections.map(
                                    (item, index) =>
                                      index === sectionIndex
                                        ? {
                                            ...item,
                                            paragraphs: item.paragraphs.map(
                                              (text, textIndex) =>
                                                textIndex === paragraphIndex
                                                  ? event.target.value
                                                  : text
                                            ),
                                          }
                                        : item
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className={RICH_ACTION_CLASS}
                              aria-label={`${t.services.remove} ${t.services.richParagraphsLabel}`}
                              onClick={() =>
                                updateRichContent(locale, (current) => ({
                                  ...current,
                                  sections: current.sections.map(
                                    (item, index) =>
                                      index === sectionIndex
                                        ? {
                                            ...item,
                                            paragraphs: item.paragraphs.filter(
                                              (_, textIndex) =>
                                                textIndex !== paragraphIndex
                                            ),
                                          }
                                        : item
                                  ),
                                }))
                              }
                            >
                              {t.services.remove}
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <h5 className="text-sm font-semibold">
                            {t.services.richBulletsLabel}
                          </h5>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                sections: current.sections.map((item, index) =>
                                  index === sectionIndex
                                    ? {
                                        ...item,
                                        bullets: [...item.bullets, ""],
                                      }
                                    : item
                                ),
                              }))
                            }
                          >
                            {t.services.richAddBullet}
                          </button>
                        </div>
                        {section.bullets.map((bullet, bulletIndex) => (
                          <div
                            key={bulletIndex}
                            className="flex items-start gap-2"
                          >
                            <input
                              aria-label={`${t.services.richBulletsLabel} ${bulletIndex + 1}`}
                              className={RICH_FIELD_CLASS}
                              value={bullet}
                              onChange={(event) =>
                                updateRichContent(locale, (current) => ({
                                  ...current,
                                  sections: current.sections.map(
                                    (item, index) =>
                                      index === sectionIndex
                                        ? {
                                            ...item,
                                            bullets: item.bullets.map(
                                              (text, textIndex) =>
                                                textIndex === bulletIndex
                                                  ? event.target.value
                                                  : text
                                            ),
                                          }
                                        : item
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              className={RICH_ACTION_CLASS}
                              aria-label={`${t.services.remove} ${t.services.richBulletsLabel}`}
                              onClick={() =>
                                updateRichContent(locale, (current) => ({
                                  ...current,
                                  sections: current.sections.map(
                                    (item, index) =>
                                      index === sectionIndex
                                        ? {
                                            ...item,
                                            bullets: item.bullets.filter(
                                              (_, textIndex) =>
                                                textIndex !== bulletIndex
                                            ),
                                          }
                                        : item
                                  ),
                                }))
                              }
                            >
                              {t.services.remove}
                            </button>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">{t.services.richFaqsLabel}</h4>
                    <button
                      type="button"
                      className={RICH_ACTION_CLASS}
                      onClick={() =>
                        updateRichContent(locale, (current) => ({
                          ...current,
                          faqs: [
                            ...current.faqs,
                            { question: "", answer: "" },
                          ],
                        }))
                      }
                    >
                      {t.services.richAddFaq}
                    </button>
                  </div>

                  {content.faqs.map((faq, faqIndex) => (
                    <article
                      key={faqIndex}
                      className="space-y-3 rounded-lg border border-[var(--color-border)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">
                          {t.services.richFaqsLabel} {faqIndex + 1}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            aria-label={t.services.moveUp}
                            disabled={faqIndex === 0}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                faqs: moveItem(current.faqs, faqIndex, -1),
                              }))
                            }
                          >
                            {t.services.moveUp}
                          </button>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            aria-label={t.services.moveDown}
                            disabled={faqIndex === content.faqs.length - 1}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                faqs: moveItem(current.faqs, faqIndex, 1),
                              }))
                            }
                          >
                            {t.services.moveDown}
                          </button>
                          <button
                            type="button"
                            className={RICH_ACTION_CLASS}
                            onClick={() =>
                              updateRichContent(locale, (current) => ({
                                ...current,
                                faqs: current.faqs.filter(
                                  (_, index) => index !== faqIndex
                                ),
                              }))
                            }
                          >
                            {t.services.remove}
                          </button>
                        </div>
                      </div>
                      <label className="flex flex-col gap-1.5 text-sm font-medium">
                        {t.services.richFaqQuestionLabel}
                        <input
                          className={RICH_FIELD_CLASS}
                          value={faq.question}
                          onChange={(event) =>
                            updateRichContent(locale, (current) => ({
                              ...current,
                              faqs: current.faqs.map((item, index) =>
                                index === faqIndex
                                  ? { ...item, question: event.target.value }
                                  : item
                              ),
                            }))
                          }
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-sm font-medium">
                        {t.services.richFaqAnswerLabel}
                        <textarea
                          rows={3}
                          className={RICH_FIELD_CLASS}
                          value={faq.answer}
                          onChange={(event) =>
                            updateRichContent(locale, (current) => ({
                              ...current,
                              faqs: current.faqs.map((item, index) =>
                                index === faqIndex
                                  ? { ...item, answer: event.target.value }
                                  : item
                              ),
                            }))
                          }
                        />
                      </label>
                    </article>
                  ))}
                </div>
              </fieldset>
            );
          })}
          {richError && <p className="text-sm text-red-600">{richError}</p>}
          {saveError && <p className="text-sm text-red-600">{saveError}</p>}
        </section>

        <div className="space-y-4 mb-4">
          <label className="block font-medium text-sm text-[var(--color-foreground)]">
            {t.services.uploadImage}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => uploadImage(event.target.files?.[0] ?? null)}
            className="block w-full text-sm text-[var(--color-foreground-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[var(--color-primary-soft)] file:text-[var(--color-primary)]"
          />
          {pendingImage && (
            <img
              src={pendingImage}
              alt={t.services.imageAlt}
              className="h-24 w-32 object-cover rounded-lg border border-[var(--color-border)]"
            />
          )}
        </div>

        <DynamicForm<ServiceFormValues>
          schema={serviceSchema}
          fields={serviceFields}
          defaultValues={
            selected
              ? {
                  slug: selected.slug,
                  status: selected.status,
                  title: selected.title,
                  category: selected.category,
                  shortDescription: selected.shortDescription,
                  description: selected.description,
                  seoTitle: selected.seoTitle,
                  seoDescription: selected.seoDescription,
                  image: selected.image || "",
                }
              : {
                  slug: "",
                  status: "DRAFT",
                  title: { en: "", ar: "" },
                  category: { en: "", ar: "" },
                  shortDescription: { en: "", ar: "" },
                  description: { en: "", ar: "" },
                  seoTitle: { en: "", ar: "" },
                  seoDescription: { en: "", ar: "" },
                  image: "",
                }
          }
          onSubmit={handleSubmitForm}
          submitLabel={
            selected ? t.services.submitEdit : t.services.submitNew
          }
        />
      </AdminModal>
    </div>
  );
}