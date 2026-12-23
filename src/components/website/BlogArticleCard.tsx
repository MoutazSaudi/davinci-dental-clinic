import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { PublishedBlogPost } from "@/lib/services/blog.service";
import { getMessages } from "@/lib/i18n";

export function BlogArticleCard({
  post,
  locale,
  featured = false,
}: {
  post: PublishedBlogPost;
  locale: Locale;
  featured?: boolean;
}) {
  const messages = getMessages(locale);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
  }).format(post.publishedAt);

  return (
    <article
      className={`group overflow-hidden rounded-[28px] border border-[#e5eeeb] bg-white shadow-[0_14px_32px_rgba(11,59,90,0.05)] transition-shadow hover:shadow-[0_20px_42px_rgba(11,59,90,0.11)] ${
        featured ? "lg:grid lg:grid-cols-[1.05fr_0.95fr]" : ""
      }`}
    >
      <Link
        href={`/${locale}/blog/${post.slug}`}
        aria-label={`${messages.blog.readArticle}: ${post.title}`}
        className={`relative block overflow-hidden bg-[#edf4f2] ${
          featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[360px]" : "aspect-[16/10]"
        }`}
      >
        <Image
          src={post.featuredImage}
          alt={post.featuredImageAlt}
          fill
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 50vw"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </Link>

      <div className={`flex flex-col p-5 sm:p-7 ${featured ? "lg:p-9" : ""}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#2b7a78]">
          <span className="rounded-full bg-[#edf6f5] px-3 py-1.5">
            {post.category}
          </span>
          <time dateTime={post.publishedAt.toISOString()}>{date}</time>
          {featured && (
            <span className="rounded-full bg-[#fff4d6] px-3 py-1.5 text-[#745d1c]">
              {messages.blog.featured}
            </span>
          )}
        </div>

        <h2
          className={`mt-4 font-bold leading-tight text-[#0b3b5a] ${
            featured ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl"
          }`}
        >
          <Link
            href={`/${locale}/blog/${post.slug}`}
            className="transition-colors hover:text-[#187c78]"
          >
            {post.title}
          </Link>
        </h2>
        <p
          className={`mt-3 line-clamp-3 text-sm leading-7 text-slate-600 ${
            featured ? "sm:text-base sm:leading-8" : ""
          }`}
        >
          {post.excerpt}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{post.author}</span>
          </p>
          <Link
            href={`/${locale}/blog/${post.slug}`}
            className="shrink-0 rounded-full bg-[#0b3b5a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#194a69]"
          >
            {messages.blog.readArticle}
          </Link>
        </div>
      </div>
    </article>
  );
}
