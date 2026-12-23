"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Locale } from "@/lib/i18n";

type LanguageSwitchProps = {
  locale: Locale;
  variant?: "desktop" | "mobile";
  shouldBeDark?: boolean;
  onNavigate?: () => void;
};

export function LanguageSwitch({
  locale,
  variant = "desktop",
  shouldBeDark = false,
  onNavigate,
}: LanguageSwitchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const alternateLocale: Locale = locale === "ar" ? "en" : "ar";
  const pathWithoutLocale = pathname.replace(/^\/(ar|en)/, "") || "";
  const blogArticleMatch = pathname.match(/^\/(ar|en)\/blog\/([^/]+)\/?$/);
  const [blogAlternate, setBlogAlternate] = useState<{
    pathname: string;
    href: string;
  } | null>(null);
  const blogAlternateHref =
    blogAlternate?.pathname === pathname ? blogAlternate.href : null;

  useEffect(() => {
    const match = pathname.match(/^\/(ar|en)\/blog\/([^/]+)\/?$/);
    if (!match) return;

    let active = true;
    const query = new URLSearchParams({
      locale,
      slug: match[2],
    });
    void fetch(`/api/blog/alternate?${query}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("blog_locale_unavailable");
        const data = (await response.json()) as { href?: string };
        if (
          active &&
          data.href?.startsWith(`/${alternateLocale}/blog`) &&
          !data.href.startsWith("//")
        ) {
          setBlogAlternate({ pathname, href: data.href });
        }
      })
      .catch(() => {
        if (active) {
          setBlogAlternate({
            pathname,
            href: `/${alternateLocale}/blog`,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [alternateLocale, locale, pathname]);

  const alternateHref = blogArticleMatch
    ? blogAlternateHref ?? `/${alternateLocale}/blog`
    : `/${alternateLocale}${pathWithoutLocale}`;

  async function handleBlogArticleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!blogArticleMatch || blogAlternateHref) return;
    event.preventDefault();
    try {
      const query = new URLSearchParams({
        locale,
        slug: blogArticleMatch[2],
      });
      const response = await fetch(`/api/blog/alternate?${query}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("blog_locale_unavailable");
      const data = (await response.json()) as { href?: string };
      const href =
        data.href?.startsWith(`/${alternateLocale}/blog`) &&
        !data.href.startsWith("//")
          ? data.href
          : `/${alternateLocale}/blog`;
      setBlogAlternate({ pathname, href });
      router.push(href);
    } catch {
      router.push(`/${alternateLocale}/blog`);
    }
  }

  if (variant === "mobile") {
    return (
      <Link
        href={alternateHref}
        onClick={(event) => {
          void handleBlogArticleClick(event);
          onNavigate?.();
        }}
        className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
      >
        {alternateLocale === "ar" ? "العربية (AR)" : "English (EN)"}
      </Link>
    );
  }

  return (
    <Link
      href={alternateHref}
      onClick={handleBlogArticleClick}
      className={`hidden sm:inline-flex items-center justify-center rounded-full text-white backdrop-blur-md transition-all hover:bg-white/20 ${
        shouldBeDark
          ? "bg-white/10 px-2.5 py-1 text-[11px] font-semibold"
          : "bg-white/10 px-3.5 py-2 text-xs font-semibold"
      }`}
    >
      {alternateLocale === "ar" ? "AR" : "EN"}
    </Link>
  );
}