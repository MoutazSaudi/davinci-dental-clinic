import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticleCard } from "@/components/website/BlogArticleCard";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { siteConfig } from "@/data/site";
import { getMessages, locales, type Locale } from "@/lib/i18n";
import { getPublishedBlogPosts } from "@/lib/services/blog.service";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 8;

function parsePage(value?: string) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= 10000 ? page : 1;
}

function getLocale(value: string): Locale {
  if (!locales.includes(value as Locale)) notFound();
  return value as Locale;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const safeLocale = getLocale(locale);
  const messages = getMessages(safeLocale);
  const page = parsePage(query.page);
  const canonical = `/${safeLocale}/blog${page > 1 ? `?page=${page}` : ""}`;
  const title =
    safeLocale === "ar"
      ? `المدونة | ${siteConfig.siteName.ar}`
      : `Blog | ${siteConfig.siteName.en}`;

  return {
    title: { absolute: title },
    description: messages.blog.homeDescription,
    alternates: {
      canonical,
      languages: {
        en: `/en/blog${page > 1 ? `?page=${page}` : ""}`,
        ar: `/ar/blog${page > 1 ? `?page=${page}` : ""}`,
      },
    },
    openGraph: {
      type: "website",
      title,
      description: messages.blog.homeDescription,
      url: canonical,
      siteName: siteConfig.siteName[safeLocale],
      locale: siteConfig.ogLocale[safeLocale],
    },
    twitter: {
      card: "summary",
      title,
      description: messages.blog.homeDescription,
    },
  };
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const safeLocale = getLocale(locale);
  const messages = getMessages(safeLocale);
  const requestedPage = parsePage(query.page);
  const { posts, total } = await getPublishedBlogPosts(
    safeLocale,
    requestedPage,
    PAGE_SIZE
  );
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (requestedPage > totalPages) notFound();

  const spotlight =
    requestedPage === 1
      ? posts.find((post) => post.featured) ?? posts[0]
      : undefined;
  const remaining = spotlight
    ? posts.filter((post) => post.id !== spotlight.id)
    : posts;
  return (
    <main className="min-h-screen bg-[#f6f9f8] pb-20 pt-28 text-[#172b36]">
      <Breadcrumbs
        locale={safeLocale}
        items={[{ label: messages.blog.title }]}
      />

      <header className="mx-auto max-w-7xl px-4 pb-9 pt-8 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2b7a78]">
          {messages.blog.homeEyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.04em] text-[#0b3b5a] sm:text-5xl">
          {messages.blog.homeTitle}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
          {messages.blog.homeDescription}
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-600 sm:px-6 lg:px-8">
          {messages.blog.empty}
        </p>
      ) : (
        <section
          aria-label={messages.blog.homeTitle}
          className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8"
        >
          {spotlight && (
            <BlogArticleCard
              post={spotlight}
              locale={safeLocale}
              featured
            />
          )}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {remaining.map((post) => (
              <BlogArticleCard key={post.id} post={post} locale={safeLocale} />
            ))}
          </div>
        </section>
      )}

      {totalPages > 1 && (
        <nav
          aria-label={messages.blog.paginationLabel}
          className="mx-auto mt-12 flex max-w-7xl items-center justify-center gap-3 px-4"
        >
          {requestedPage > 1 && (
            <Link
              href={
                requestedPage === 2
                  ? `/${safeLocale}/blog`
                  : `/${safeLocale}/blog?page=${requestedPage - 1}`
              }
              rel="prev"
              className="rounded-full border border-[#dfe9e6] bg-white px-4 py-2.5 text-sm font-semibold text-[#0b3b5a] hover:bg-[#edf6f5]"
            >
              {messages.blog.previous}
            </Link>
          )}
          <span className="text-sm font-semibold text-slate-600">
            {messages.blog.page}{" "}
            {new Intl.NumberFormat(safeLocale).format(requestedPage)} /{" "}
            {new Intl.NumberFormat(safeLocale).format(totalPages)}
          </span>
          {requestedPage < totalPages && (
            <Link
              href={`/${safeLocale}/blog?page=${requestedPage + 1}`}
              rel="next"
              className="rounded-full border border-[#dfe9e6] bg-white px-4 py-2.5 text-sm font-semibold text-[#0b3b5a] hover:bg-[#edf6f5]"
            >
              {messages.blog.next}
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
