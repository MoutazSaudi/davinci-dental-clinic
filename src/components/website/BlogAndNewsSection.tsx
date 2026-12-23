import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import type { PublishedBlogPost } from "@/lib/services/blog.service";
import { BlogArticleCard } from "./BlogArticleCard";

type BlogAndNewsSectionProps = {
  locale: Locale;
  posts: PublishedBlogPost[];
};

export function BlogAndNewsSection({ locale, posts }: BlogAndNewsSectionProps) {
  if (posts.length === 0) return null;

  const messages = getMessages(locale);
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const additional = posts.filter((post) => post.id !== featured.id).slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2b7a78]">
            {messages.blog.homeEyebrow}
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-[-0.04em] text-[#0b3b5a] sm:text-4xl">
            {messages.blog.homeTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            {messages.blog.homeDescription}
          </p>
        </div>
        <Link
          href={`/${locale}/blog`}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#0b3b5a]/15 bg-white px-5 text-sm font-semibold text-[#0b3b5a] transition hover:border-[#187c78] hover:text-[#187c78]"
        >
          {messages.blog.viewAll}
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <BlogArticleCard post={featured} locale={locale} featured />
        {additional.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1">
            {additional.map((post) => (
              <BlogArticleCard key={post.id} post={post} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}