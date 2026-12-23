import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticleCard } from "@/components/website/BlogArticleCard";
import { BlogContent, blogHeadingId } from "@/components/website/BlogContent";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { siteConfig } from "@/data/site";
import { getMessages, locales, type Locale } from "@/lib/i18n";
import {
  getPublishedBlogPostBySlug,
  getRelatedPublishedBlogPosts,
} from "@/lib/services/blog.service";

export const dynamic = "force-dynamic";

function getLocale(value: string): Locale {
  if (!locales.includes(value as Locale)) notFound();
  return value as Locale;
}

function absoluteUrl(path: string) {
  return new URL(path, siteConfig.baseUrl).toString();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale = getLocale(locale);
  const post = await getPublishedBlogPostBySlug(safeLocale, slug);
  if (!post) notFound();

  const fullTitle =
    post.seoTitle?.trim() ||
    `${post.title} | ${siteConfig.siteName[safeLocale]}`;
  const description = post.seoDescription?.trim() || post.excerpt;
  const image = absoluteUrl(post.featuredImage);
  const languages: Partial<Record<Locale, string>> = {};
  for (const language of locales) {
    const alternateSlug = post.alternateSlugs[language];
    if (alternateSlug) {
      languages[language] = `/${language}/blog/${alternateSlug}`;
    }
  }

  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: `/${safeLocale}/blog/${post.slug}`,
      languages,
    },
    openGraph: {
      type: "article",
      title: fullTitle,
      description,
      url: `/${safeLocale}/blog/${post.slug}`,
      siteName: siteConfig.siteName[safeLocale],
      locale: siteConfig.ogLocale[safeLocale],
      publishedTime: post.publishedAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author],
      images: [{ url: image, alt: post.featuredImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    robots: { index: true, follow: true },
    other: {
      "article:section": post.category,
      "article:published_time": post.publishedAt.toISOString(),
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = getLocale(locale);
  const post = await getPublishedBlogPostBySlug(safeLocale, slug);
  if (!post) notFound();

  const related = await getRelatedPublishedBlogPosts(
    safeLocale,
    post.id,
    post.category,
    3
  );
  const messages = getMessages(safeLocale);
  const date = new Intl.DateTimeFormat(safeLocale, {
    dateStyle: "long",
  }).format(post.publishedAt);
  const pageUrl = absoluteUrl(`/${safeLocale}/blog/${post.slug}`);
  const imageUrl = absoluteUrl(post.featuredImage);
  const headings = post.contentBlocks.flatMap((block, index) =>
    block.type === "heading"
      ? [{ text: block.text, id: blogHeadingId(block.text, index) }]
      : []
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    image: [imageUrl],
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: siteConfig.siteName[safeLocale],
    },
    mainEntityOfPage: pageUrl,
  };
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  const shareText = encodeURIComponent(post.title);
  const shareUrl = encodeURIComponent(pageUrl);
  return (
    <main className="min-h-screen bg-[#f6f9f8] pb-20 pt-28 text-[#172b36]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
      <Breadcrumbs
        locale={safeLocale}
        items={[
          {
            href: `/${safeLocale}/blog`,
            label: messages.blog.title,
          },
          { label: post.title },
        ]}
      />

      <article className="mx-auto max-w-5xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-4xl text-center">
          <span className="inline-flex rounded-full bg-[#e7f3f1] px-4 py-2 text-xs font-bold text-[#187c78]">
            {post.category}
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-[-0.04em] text-[#0b3b5a] sm:text-5xl sm:leading-[1.2]">
            {post.title}
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
            {post.excerpt}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{post.author}</span>
            <time dateTime={post.publishedAt.toISOString()}>
              {messages.blog.publishedOn} {date}
            </time>
          </div>
        </header>

        <figure className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-[28px] bg-[#e8f1ef] shadow-[0_20px_50px_rgba(11,59,90,0.12)] sm:mt-14 sm:rounded-[36px]">
          <Image
            src={post.featuredImage}
            alt={post.featuredImageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1024px"
            className="object-cover"
          />
          <figcaption className="sr-only">{post.featuredImageAlt}</figcaption>
        </figure>

        <div className="mx-auto mt-10 grid max-w-4xl gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-start">
          <div className="min-w-0">
            {headings.length >= 4 && (
              <nav
                aria-label={messages.blog.tableOfContents}
                className="mb-10 rounded-3xl border border-[#dfe9e6] bg-white p-6 sm:p-8"
              >
                <h2 className="text-lg font-bold text-[#0b3b5a]">
                  {messages.blog.tableOfContents}
                </h2>
                <ol className="mt-4 space-y-3">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className="text-sm leading-6 text-slate-600 underline decoration-[#c8dcda] underline-offset-4 hover:text-[#187c78]"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <BlogContent blocks={post.contentBlocks} />

            <section className="mt-12 border-t border-[#dfe9e6] pt-7">
              <h2 className="text-sm font-bold text-[#0b3b5a]">
                {messages.blog.share}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#dfe9e6] bg-white px-4 py-2 text-xs font-semibold text-[#0b3b5a] hover:bg-[#edf6f5]"
                >
                  Facebook
                </a>
                <a
                  href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#dfe9e6] bg-white px-4 py-2 text-xs font-semibold text-[#0b3b5a] hover:bg-[#edf6f5]"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#dfe9e6] bg-white px-4 py-2 text-xs font-semibold text-[#0b3b5a] hover:bg-[#edf6f5]"
                >
                  X
                </a>
              </div>
            </section>
          </div>
          <aside className="lg:sticky lg:top-28">
            <Link
              href={`/${safeLocale}/blog`}
              className="inline-flex min-h-11 items-center rounded-full bg-[#0b3b5a] px-5 text-sm font-semibold text-white transition hover:bg-[#194a69]"
            >
              {messages.blog.backToBlog}
            </Link>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <h2 className="mb-6 text-2xl font-bold text-[#0b3b5a] sm:text-3xl">
            {messages.blog.related}
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedPost) => (
              <BlogArticleCard
                key={relatedPost.id}
                post={relatedPost}
                locale={safeLocale}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
