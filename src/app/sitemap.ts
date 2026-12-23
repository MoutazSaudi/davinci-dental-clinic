
import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { getPublishedDoctors } from "@/lib/services/doctors";
import { getPublishedServices } from "@/lib/services/service.service";
import { getPublishedBlogSitemapEntries } from "@/lib/services/blog.service";

const locales = ["en", "ar"] as const;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/doctors",
    "/services",
    "/gallery",
    "/blog",
  ];

  const staticRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    staticPages.map((page) => ({
      url: `${siteConfig.baseUrl}/${locale}${page}`,
      changeFrequency: "monthly" as const,
      priority: page === "" ? 1 : 0.7,
    }))
  );

  const [
    enServices,
    arServices,
    enDoctors,
    arDoctors,
    enBlogPosts,
    arBlogPosts,
  ] = await Promise.all([
    getPublishedServices("en"),
    getPublishedServices("ar"),
    getPublishedDoctors("en"),
    getPublishedDoctors("ar"),
    getPublishedBlogSitemapEntries("en"),
    getPublishedBlogSitemapEntries("ar"),
  ]);
  const servicesByLocale = [
    { locale: "en", services: enServices },
    { locale: "ar", services: arServices },
  ] as const;
  const serviceRoutes: MetadataRoute.Sitemap = servicesByLocale.flatMap(
    ({ locale, services }) =>
      services.map((service) => ({
        url: `${siteConfig.baseUrl}/${locale}/services/${service.slug}`,
        lastModified: service.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }))
  );

  const doctorsByLocale = [
    { locale: "en", doctors: enDoctors },
    { locale: "ar", doctors: arDoctors },
  ] as const;
  const doctorRoutes: MetadataRoute.Sitemap = doctorsByLocale.flatMap(
    ({ locale, doctors }) =>
      doctors.map((doctor) => ({
        url: `${siteConfig.baseUrl}/${locale}/doctors/${doctor.slug}`,
        lastModified: doctor.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }))
  );

  const blogPostsByLocale = [
    { locale: "en", posts: enBlogPosts },
    { locale: "ar", posts: arBlogPosts },
  ] as const;
  const blogRoutes: MetadataRoute.Sitemap = blogPostsByLocale.flatMap(
    ({ locale, posts }) =>
      posts.map((post) => ({
        url: `${siteConfig.baseUrl}/${locale}/blog/${post.slug}`,
        lastModified: post.lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }))
  );

  return [...staticRoutes, ...serviceRoutes, ...doctorRoutes, ...blogRoutes];
}
