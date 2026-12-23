"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import AdminTable from "@/components/admin/AdminTable";
import { BlogContent } from "@/components/website/BlogContent";
import { useAdminT } from "@/app/hooks/useAdminT";
import {
  createBlogSlug,
  type BlogContentBlock,
} from "@/lib/validations/blog";

type BlogLocale = "en" | "ar";
type BlogStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

type BlogTranslation = {
  locale: BlogLocale;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  featuredImageAlt: string;
  contentBlocks: BlogContentBlock[];
  status: BlogStatus;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
};

type BlogPost = {
  id: string;
  featuredImage: string | null;
  featured: boolean;
  status: BlogStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  translations: Record<BlogLocale, BlogTranslation | null>;
};

const LOCALES = ["en", "ar"] as const;
const FIELD_CLASS =
  "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)]";
const BUTTON_CLASS =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-background-soft)] disabled:cursor-not-allowed disabled:opacity-50";

function emptyTranslation(locale: BlogLocale): BlogTranslation {
  return {
    locale,
    slug: "",
    title: "",
    excerpt: "",
    category: "",
    author: "",
    featuredImageAlt: "",
    contentBlocks: [],
    status: "DRAFT",
    publishedAt: new Date().toISOString().slice(0, 10),
    seoTitle: "",
    seoDescription: "",
  };
}

function dateValue(value: string | null | undefined, locale: BlogLocale) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
    new Date(value)
  );
}

async function fetchBlogPosts(signal?: AbortSignal): Promise<BlogPost[]> {
  const response = await fetch("/api/admin/blogs", {
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("blog_list_failed");
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("blog_list_invalid");
  return data as BlogPost[];
}

function statusText(status: BlogStatus, t: ReturnType<typeof useAdminT>["t"]) {
  if (status === "PUBLISHED") return t.blogs.statusPublished;
  if (status === "ARCHIVED") return t.blogs.statusArchived;
  return t.blogs.statusDraft;
}

function statusClass(status: BlogStatus) {
  if (status === "PUBLISHED") return "bg-emerald-100 text-emerald-800";
  if (status === "ARCHIVED") return "bg-slate-100 text-slate-700";
  return "bg-amber-100 text-amber-800";
}

export default function BlogAdminClient() {
  const { locale, isRtl, t } = useAdminT();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | BlogStatus>("ALL");
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeLocale, setActiveLocale] = useState<BlogLocale>(locale);
  const [translations, setTranslations] = useState<
    Record<BlogLocale, BlogTranslation>
  >({
    en: emptyTranslation("en"),
    ar: emptyTranslation("ar"),
  });
  const [featuredImage, setFeaturedImage] = useState("");
  const [featured, setFeatured] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setPosts(await fetchBlogPosts());
    } catch {
      setLoadError(t.blogs.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [t.blogs.loadFailed]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void fetchBlogPosts(controller.signal)
      .then((data) => {
        if (active) setPosts(data);
      })
      .catch(() => {
        if (active) setLoadError(t.blogs.loadFailed);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [t.blogs.loadFailed]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      const translationsForPost = LOCALES.flatMap((key) =>
        post.translations[key] ? [post.translations[key]!] : []
      );
      const matchesQuery =
        !normalizedQuery ||
        translationsForPost.some((translation) =>
          [
            translation.title,
            translation.slug,
            translation.category,
            translation.author,
          ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
        );
      const matchesStatus =
        statusFilter === "ALL" ||
        translationsForPost.some(
          (translation) => translation.status === statusFilter
        );
      return matchesQuery && matchesStatus;
    });
  }, [posts, query, statusFilter]);

  function startCreate() {
    setSelectedId(null);
    setTranslations({
      en: emptyTranslation("en"),
      ar: emptyTranslation("ar"),
    });
    setFeaturedImage("");
    setFeatured(false);
    setActiveLocale(locale);
    setPreview(false);
    setFormError("");
    setOpen(true);
  }

  function startEdit(post: BlogPost) {
    setSelectedId(post.id);
    setTranslations({
      en: post.translations.en
        ? { ...post.translations.en, publishedAt: post.translations.en.publishedAt?.slice(0, 10) ?? "" }
        : emptyTranslation("en"),
      ar: post.translations.ar
        ? { ...post.translations.ar, publishedAt: post.translations.ar.publishedAt?.slice(0, 10) ?? "" }
        : emptyTranslation("ar"),
    });
    setFeaturedImage(post.featuredImage ?? "");
    setFeatured(post.featured);
    setActiveLocale(locale);
    setPreview(false);
    setFormError("");
    setOpen(true);
  }

  function changeTranslation(
    language: BlogLocale,
    update: (current: BlogTranslation) => BlogTranslation
  ) {
    setTranslations((current) => ({
      ...current,
      [language]: update(current[language]),
    }));
    setFormError("");
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return null;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setFormError(t.blogs.uploadFailed);
      return null;
    }
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    setFormError("");
    try {
      const response = await fetch("/api/admin/blogs/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("blog_image_upload_failed");
      const data = (await response.json()) as { url?: string };
      if (!data.url) throw new Error("blog_image_url_missing");
      return data.url;
    } catch {
      setFormError(t.blogs.uploadFailed);
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function save(status?: BlogStatus) {
    const translation = translations[activeLocale];
    if (!translation.title.trim()) {
      setFormError(t.blogs.titleRequired);
      return;
    }
    const slug = translation.slug.trim() || createBlogSlug(translation.title);
    if (!slug) {
      setFormError(t.blogs.slugRequired);
      return;
    }
    const nextTranslation = {
      ...translation,
      slug,
      status: status ?? translation.status,
    };

    setSaving(true);
    setFormError("");
    try {
      const response = await fetch(
        selectedId ? `/api/admin/blogs/${selectedId}` : "/api/admin/blogs",
        {
          method: selectedId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            featuredImage: featuredImage || null,
            featured,
            translations: {
              [activeLocale]: {
                ...nextTranslation,
                publishedAt: nextTranslation.publishedAt || null,
              },
            },
          }),
        }
      );

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        if (error?.error === "duplicate_slug") {
          setFormError(t.blogs.duplicateSlug);
        } else if (error?.error === "translation_incomplete") {
          setFormError(t.blogs.translationIncomplete);
        } else {
          setFormError(t.blogs.saveFailed);
        }
        return;
      }

      setOpen(false);
      await refresh();
    } catch {
      setFormError(t.blogs.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function removePost(post: BlogPost) {
    if (!window.confirm(t.blogs.deleteConfirm)) return;
    try {
      const response = await fetch(`/api/admin/blogs/${post.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setLoadError(t.blogs.deleteFailed);
        return;
      }
      await refresh();
    } catch {
      setLoadError(t.blogs.deleteFailed);
    }
  }

  const activeTranslation = translations[activeLocale];
  const displayTitle =
    posts.length > 0
      ? `${t.blogs.totalPosts}: ${posts.length}`
      : t.blogs.totalPosts;

  return (
    <div className="space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            {t.blogs.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
            {t.blogs.description}
          </p>
          <p className="mt-2 text-xs font-semibold text-[var(--color-foreground-muted)]">
            {displayTitle}
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          + {t.blogs.newPost}
        </button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">{t.blogs.search}</span>
          <input
            type="search"
            className={FIELD_CLASS}
            placeholder={t.blogs.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="sm:w-56">
          <span className="sr-only">{t.blogs.filterStatus}</span>
          <select
            className={FIELD_CLASS}
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "ALL" | BlogStatus)
            }
          >
            <option value="ALL">{t.blogs.allStatuses}</option>
            <option value="DRAFT">{t.blogs.statusDraft}</option>
            <option value="PUBLISHED">{t.blogs.statusPublished}</option>
            <option value="ARCHIVED">{t.blogs.statusArchived}</option>
          </select>
        </label>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm text-[var(--color-foreground-muted)]">
          {t.blogs.loading}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {loadError}
        </div>
      ) : (
        <AdminTable<BlogPost>
          items={filteredPosts}
          pageSize={10}
          emptyMessage={t.blogs.empty}
          headers={
            <tr>
              <th className="p-3 text-start">{t.blogs.cover}</th>
              <th className="p-3 text-start">{t.blogs.titleLabel}</th>
              <th className="p-3 text-start">{t.blogs.language}</th>
              <th className="p-3 text-start">{t.blogs.category}</th>
              <th className="p-3 text-start">{t.blogs.author}</th>
              <th className="p-3 text-start">{t.blogs.createdAt}</th>
              <th className="p-3 text-start">{t.blogs.publishedAt}</th>
              <th className="p-3 text-start">{t.blogs.status}</th>
              <th className="p-3 text-start">{t.common.actions}</th>
            </tr>
          }
          renderRow={(post) => {
            const chosen =
              post.translations[locale] ??
              post.translations[locale === "ar" ? "en" : "ar"];
            return (
              <>
                <td className="p-3 align-middle">
                  {post.featuredImage ? (
                    <Image
                      src={post.featuredImage}
                      alt={chosen?.featuredImageAlt ?? ""}
                      width={88}
                      height={60}
                      className="h-14 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[var(--color-foreground-muted)]">
                      —
                    </span>
                  )}
                </td>
                <td className="min-w-48 p-3 align-middle">
                  <p className="font-semibold">{chosen?.title ?? "—"}</p>
                  {post.featured && (
                    <span className="text-xs text-amber-700">
                      {t.blogs.featured}
                    </span>
                  )}
                  <p className="mt-1 break-all font-mono text-[10px] text-[var(--color-foreground-muted)]">
                    {chosen?.slug ?? ""}
                  </p>
                </td>
                <td className="p-3 align-middle">
                  <div className="flex flex-col gap-1.5">
                    {LOCALES.map((language) => {
                      const translation = post.translations[language];
                      return (
                        <span
                          key={language}
                          className="inline-flex items-center gap-1.5 text-xs"
                        >
                          <span className="font-semibold uppercase">
                            {language}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 ${translation ? statusClass(translation.status) : "bg-slate-100 text-slate-500"}`}
                          >
                            {translation
                              ? statusText(translation.status, t)
                              : t.blogs.missingTranslation}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </td>
                <td className="p-3 align-middle">{chosen?.category || "—"}</td>
                <td className="p-3 align-middle">{chosen?.author || "—"}</td>
                <td className="whitespace-nowrap p-3 align-middle text-xs">
                  {dateValue(post.createdAt, locale)}
                </td>
                <td className="whitespace-nowrap p-3 align-middle text-xs">
                  {dateValue(chosen?.publishedAt, locale)}
                </td>
                <td className="p-3 align-middle">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(post.status)}`}
                  >
                    {statusText(post.status, t)}
                  </span>
                </td>
                <td className="p-3 align-middle">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className={BUTTON_CLASS}
                    >
                      {t.common.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removePost(post)}
                      className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      {t.common.delete}
                    </button>
                  </div>
                </td>
              </>
            );
          }}
        />
      )}

      {open && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-form-title"
            className="my-4 w-full max-w-5xl overflow-hidden rounded-2xl bg-[var(--color-surface)] shadow-2xl sm:my-8"
            dir={isRtl ? "rtl" : "ltr"}
          >
            <header className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] p-5 sm:p-6">
              <div>
                <h2
                  id="blog-form-title"
                  className="text-xl font-bold text-[var(--color-foreground)]"
                >
                  {selectedId ? t.blogs.formEdit : t.blogs.formNew}
                </h2>
                <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">
                  {t.blogs.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.common.close}
                className={BUTTON_CLASS}
              >
                ×
              </button>
            </header>

            <div className="max-h-[calc(100vh-12rem)] space-y-6 overflow-y-auto p-4 sm:p-6">
              <section className="grid gap-4 rounded-2xl border border-[var(--color-border)] p-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  {t.blogs.featuredImage}
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      aria-label={t.blogs.uploadImage}
                      disabled={uploading}
                      onChange={async (event) => {
                        const url = await uploadImage(event.target.files?.[0]);
                        if (url) setFeaturedImage(url);
                        event.target.value = "";
                      }}
                      className="max-w-full text-xs"
                    />
                    {uploading && (
                      <span className="text-xs text-[var(--color-foreground-muted)]">
                        {t.common.uploading}
                      </span>
                    )}
                  </div>
                  {featuredImage && (
                    <Image
                      src={featuredImage}
                      alt=""
                      width={640}
                      height={360}
                      className="mt-2 aspect-video w-full max-w-md rounded-xl object-cover"
                    />
                  )}
                </label>
                <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(event) => setFeatured(event.target.checked)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  {t.blogs.featured}
                </label>
              </section>

              <div className="flex flex-wrap gap-2" role="tablist">
                {LOCALES.map((language) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeLocale === language}
                    key={language}
                    onClick={() => {
                      setActiveLocale(language);
                      setPreview(false);
                    }}
                    className={`min-h-11 rounded-full px-5 text-sm font-semibold transition ${
                      activeLocale === language
                        ? "bg-[var(--color-primary)] text-white"
                        : "border border-[var(--color-border)] text-[var(--color-foreground)] hover:bg-[var(--color-background-soft)]"
                    }`}
                  >
                    {language === "en"
                      ? t.blogs.translationEnglish
                      : t.blogs.translationArabic}
                  </button>
                ))}
              </div>

              {preview ? (
                <BlogPreview
                  translation={activeTranslation}
                  image={featuredImage}
                  locale={activeLocale}
                  t={t.blogs}
                />
              ) : (
                <div
                  key={activeLocale}
                  className="space-y-5"
                  dir={activeLocale === "ar" ? "rtl" : "ltr"}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t.blogs.titleLabel}>
                      <input
                        className={FIELD_CLASS}
                        value={activeTranslation.title}
                        onChange={(event) => {
                          const value = event.target.value;
                          changeTranslation(activeLocale, (current) => {
                            const previousGenerated = createBlogSlug(current.title);
                            return {
                              ...current,
                              title: value,
                              slug:
                                !current.slug ||
                                current.slug === previousGenerated
                                  ? createBlogSlug(value)
                                  : current.slug,
                            };
                          });
                        }}
                      />
                    </Field>
                    <Field label={t.blogs.slug}>
                      <input
                        dir="ltr"
                        className={FIELD_CLASS}
                        value={activeTranslation.slug}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            slug: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.excerpt}>
                      <textarea
                        rows={3}
                        className={FIELD_CLASS}
                        value={activeTranslation.excerpt}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            excerpt: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.categoryLabel}>
                      <input
                        className={FIELD_CLASS}
                        value={activeTranslation.category}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            category: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.authorLabel}>
                      <input
                        className={FIELD_CLASS}
                        value={activeTranslation.author}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            author: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.featuredImageAlt}>
                      <input
                        className={FIELD_CLASS}
                        value={activeTranslation.featuredImageAlt}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            featuredImageAlt: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.publishDateLabel}>
                      <input
                        type="date"
                        dir="ltr"
                        className={FIELD_CLASS}
                        value={activeTranslation.publishedAt}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            publishedAt: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.status}>
                      <select
                        className={FIELD_CLASS}
                        value={activeTranslation.status}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            status: event.target.value as BlogStatus,
                          }))
                        }
                      >
                        <option value="DRAFT">{t.blogs.statusDraft}</option>
                        <option value="PUBLISHED">
                          {t.blogs.statusPublished}
                        </option>
                        <option value="ARCHIVED">
                          {t.blogs.statusArchived}
                        </option>
                      </select>
                    </Field>
                    <Field label={t.blogs.seoTitle}>
                      <input
                        className={FIELD_CLASS}
                        value={activeTranslation.seoTitle}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            seoTitle: event.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label={t.blogs.seoDescription}>
                      <textarea
                        rows={2}
                        className={FIELD_CLASS}
                        value={activeTranslation.seoDescription}
                        onChange={(event) =>
                          changeTranslation(activeLocale, (current) => ({
                            ...current,
                            seoDescription: event.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <section className="space-y-3 rounded-2xl border border-[var(--color-border)] p-4">
                    <h3 className="font-bold text-[var(--color-foreground)]">
                      {t.blogs.content}
                    </h3>
                    <BlogContentEditor
                      blocks={activeTranslation.contentBlocks}
                      onChange={(blocks) =>
                        changeTranslation(activeLocale, (current) => ({
                          ...current,
                          contentBlocks: blocks,
                        }))
                      }
                      onUpload={uploadImage}
                      t={t.blogs}
                    />
                  </section>
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                >
                  {formError}
                </p>
              )}
            </div>

            <footer className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-background-soft)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={BUTTON_CLASS}
              >
                {t.blogs.cancel}
              </button>
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPreview((value) => !value)}
                  className={BUTTON_CLASS}
                >
                  {t.blogs.preview}
                </button>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void save("DRAFT")}
                  className={BUTTON_CLASS}
                >
                  {t.blogs.saveDraft}
                </button>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void save("ARCHIVED")}
                  className={BUTTON_CLASS}
                >
                  {t.blogs.archive}
                </button>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void save("PUBLISHED")}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? t.blogs.saving
                    : activeTranslation.status === "PUBLISHED"
                      ? t.blogs.save
                      : t.blogs.publish}
                </button>
                {activeTranslation.status === "PUBLISHED" && (
                  <button
                    type="button"
                    disabled={saving || uploading}
                    onClick={() => void save("DRAFT")}
                    className={BUTTON_CLASS}
                  >
                    {t.blogs.unpublish}
                  </button>
                )}
              </div>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-[var(--color-foreground)]">
      {label}
      {children}
    </label>
  );
}

function BlogPreview({
  translation,
  image,
  locale,
  t,
}: {
  translation: BlogTranslation;
  image: string;
  locale: BlogLocale;
  t: ReturnType<typeof useAdminT>["t"]["blogs"];
}) {
  return (
    <article
      className="mx-auto max-w-4xl rounded-2xl border border-[var(--color-border)] bg-white p-5 sm:p-8"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
        {t.previewTitle}
      </p>
      <h2 className="mt-3 text-3xl font-bold leading-tight text-[#0b3b5a]">
        {translation.title}
      </h2>
      <p className="mt-3 text-base leading-8 text-slate-600">
        {translation.excerpt}
      </p>
      {image && (
        <Image
          src={image}
          alt={translation.featuredImageAlt}
          width={1200}
          height={675}
          className="mt-6 aspect-video w-full rounded-2xl object-cover"
        />
      )}
      <p className="mt-4 text-sm text-slate-500">
        {translation.author} · {translation.category}
      </p>
      {translation.contentBlocks.length ? (
        <div className="mt-8">
          <BlogContent blocks={translation.contentBlocks} />
        </div>
      ) : (
        <p className="mt-8 text-sm text-slate-500">{t.previewEmpty}</p>
      )}
    </article>
  );
}

function BlogContentEditor({
  blocks,
  onChange,
  onUpload,
  t,
}: {
  blocks: BlogContentBlock[];
  onChange: (blocks: BlogContentBlock[]) => void;
  onUpload: (file: File | undefined) => Promise<string | null>;
  t: ReturnType<typeof useAdminT>["t"]["blogs"];
}) {
  function updateBlock(index: number, next: BlogContentBlock) {
    onChange(blocks.map((block, blockIndex) => (blockIndex === index ? next : block)));
  }

  function addBlock(type: BlogContentBlock["type"]) {
    const newBlock: BlogContentBlock =
      type === "heading"
        ? { type, level: "h2", text: "" }
        : type === "paragraph"
          ? { type, text: "" }
          : type === "list"
            ? { type, ordered: false, items: [] }
            : type === "link"
              ? { type, text: "", href: "/" }
              : type === "image"
                ? { type, src: "", alt: "" }
                : { type, text: "" };
    onChange([...blocks, newBlock]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("heading")}>{t.addHeading}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("paragraph")}>{t.addParagraph}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("list")}>{t.addList}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("link")}>{t.addLink}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("image")}>{t.addImage}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("quote")}>{t.addQuote}</button>
        <button type="button" className={BUTTON_CLASS} onClick={() => addBlock("highlight")}>{t.addHighlight}</button>
      </div>

      {blocks.map((block, index) => (
        <fieldset
          key={index}
          className="space-y-3 rounded-xl border border-[var(--color-border)] p-3 sm:p-4"
        >
          <legend className="px-2 text-xs font-bold uppercase text-[var(--color-foreground-muted)]">
            {index + 1}
          </legend>
          {block.type === "heading" && (
            <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.headingLevel}
                <select
                  className={FIELD_CLASS}
                  value={block.level}
                  onChange={(event) =>
                    updateBlock(index, {
                      ...block,
                      level: event.target.value as "h2" | "h3",
                    })
                  }
                >
                  <option value="h2">H2</option>
                  <option value="h3">H3</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.headingText}
                <input
                  className={FIELD_CLASS}
                  value={block.text}
                  onChange={(event) =>
                    updateBlock(index, { ...block, text: event.target.value })
                  }
                />
              </label>
            </div>
          )}
          {block.type === "paragraph" && (
            <label className="flex flex-col gap-1 text-xs font-semibold">
              {t.paragraphText}
              <textarea
                rows={5}
                className={FIELD_CLASS}
                value={block.text}
                onChange={(event) =>
                  updateBlock(index, { ...block, text: event.target.value })
                }
              />
            </label>
          )}
          {block.type === "list" && (
            <div className="space-y-3">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.listType}
                <select
                  className={FIELD_CLASS}
                  value={block.ordered ? "ordered" : "unordered"}
                  onChange={(event) =>
                    updateBlock(index, {
                      ...block,
                      ordered: event.target.value === "ordered",
                    })
                  }
                >
                  <option value="unordered">{t.unorderedList}</option>
                  <option value="ordered">{t.orderedList}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.listItems}
                <textarea
                  rows={4}
                  className={FIELD_CLASS}
                  value={block.items.join("\n")}
                  onChange={(event) =>
                    updateBlock(index, {
                      ...block,
                      items: event.target.value.split("\n"),
                    })
                  }
                />
              </label>
            </div>
          )}
          {block.type === "link" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.linkText}
                <input
                  className={FIELD_CLASS}
                  value={block.text}
                  onChange={(event) =>
                    updateBlock(index, { ...block, text: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.linkUrl}
                <input
                  dir="ltr"
                  className={FIELD_CLASS}
                  value={block.href}
                  onChange={(event) =>
                    updateBlock(index, { ...block, href: event.target.value })
                  }
                />
              </label>
            </div>
          )}
          {block.type === "image" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.imageUrl}
                <input
                  dir="ltr"
                  className={FIELD_CLASS}
                  value={block.src}
                  onChange={(event) =>
                    updateBlock(index, { ...block, src: event.target.value })
                  }
                />
                <input
                  type="file"
                  accept="image/*"
                  aria-label={t.uploadImage}
                  className="mt-2 text-xs"
                  onChange={async (event) => {
                    const url = await onUpload(event.target.files?.[0]);
                    if (url) updateBlock(index, { ...block, src: url });
                    event.target.value = "";
                  }}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">
                {t.imageAlt}
                <input
                  className={FIELD_CLASS}
                  value={block.alt}
                  onChange={(event) =>
                    updateBlock(index, { ...block, alt: event.target.value })
                  }
                />
              </label>
            </div>
          )}
          {(block.type === "quote" || block.type === "highlight") && (
            <label className="flex flex-col gap-1 text-xs font-semibold">
              {block.type === "quote" ? t.quoteText : t.highlightText}
              <textarea
                rows={3}
                className={FIELD_CLASS}
                value={block.text}
                onChange={(event) =>
                  updateBlock(index, { ...block, text: event.target.value })
                }
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => onChange(blocks.filter((_, blockIndex) => blockIndex !== index))}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            {t.removeBlock}
          </button>
        </fieldset>
      ))}
    </div>
  );
}
