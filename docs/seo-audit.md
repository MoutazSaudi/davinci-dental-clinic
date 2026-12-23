# Comprehensive SEO Audit

Scope: repository source inspection only. I did not run build, tests, lint, typecheck, or browser/hosting checks. Live deployment behavior, DNS, Search Console data, Google account settings, and real Core Web Vitals remain unverified.

## Priority findings

1. **CRITICAL — Production canonical domain is not established in the repository.** [src/data/site.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/site.ts), [src/app/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/layout.tsx), [src/app/sitemap.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/sitemap.ts), [src/app/robots.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/robots.ts), [.env.example](/home/moutaz/Desktop/Projects/damascus-dental-clinic/.env.example)
   - Finding: `NEXT_PUBLIC_SITE_URL` can be unset; all SEO helpers then fall back to `http://localhost:3000` or a hard-coded localhost robot host. This can expose a development URL in production metadata/sitemap/robots if deployment configuration is missing.
   - Fix: application code: fail closed or validate an HTTPS canonical URL at startup rather than fall back to localhost. Hosting/DNS: set the canonical production domain. Migration/manual: verify the chosen hostname and all DNS/redirect settings.

2. **CRITICAL — Domain migration and old-domain redirects are unverified.** [next.config.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/next.config.ts), [scripts/scraped/](/home/moutaz/Desktop/Projects/damascus-dental-clinic/scripts/scraped), [scripts/fetch-en-urls.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/scripts/fetch-en-urls.ts)
   - Finding: source artifacts contain `davincidental.ae`, while the visible project is branded Amal Dental Clinic. No repository redirect rule establishes an old-to-new domain migration. The root route only redirects `/` to `/en`.
   - Fix: application code: add and test permanent redirects only after the final URL map is known. DNS/hosting: redirect HTTP, `www`, and any old domain/apex variants to one HTTPS canonical host. Business/SEO: map old indexed URLs and submit a migration plan in Google Search Console.

3. **CRITICAL — Dashboard and login indexing is not protected by Noindex, and robots.txt blocks crawling.** [src/app/robots.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/robots.ts), [src/app/admin/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/admin/layout.tsx), [src/app/admin/(dashboard)/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/admin/(dashboard)/layout.tsx), [src/app/admin/login/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/admin/login/page.tsx)
   - Finding: `/admin` is Disallowed, but login/admin pages have no visible page-level `noindex`, and robots.txt is not a security mechanism. Blocking crawlers prevents them from seeing a future Noindex directive.
   - Fix: application code: add `robots: { index:false, follow:false }` to login and admin metadata/layout responses, and preferably allow crawling to read those directives. Authentication/API protection remains separate.

4. **HIGH — Public sitemap uses mock/static data, artificial lastmod, and may diverge from CMS/public routes.** [src/app/sitemap.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/sitemap.ts), [src/data/mock/services.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/mock/services.ts)
   - Finding: service URLs come from `serviceCatalog`, while public doctor/gallery content comes from Prisma and blog/testimonial data has no public route. Every entry uses `lastModified: new Date()`, including static content. The sitemap has no meaningful `publishedAt/updatedAt` data.
   - Fix: application code: generate sitemap entries from actual published CMS records, use `updatedAt/publishedAt` for meaningful lastmod, remove mock-only/invalid routes, and cover newly deleted or unpublished records. Live check: verify `/sitemap.xml` output after deployment.

## 14-phase audit

### Phase 1 — Project discovery and route inventory

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Next.js App Router rendering and route inventory | **VERIFIED** | Next 16 App Router pages/layouts are present, with Server Components and Server Actions/API routes. Public locale routes: `/[locale]`, `/about`, `/contact`, `/doctors`, `/services`, `/gallery`, and service detail. Private routes: `/admin` and `/api/admin`. | No application change required. Re-run route inventory against live deployment. |
| Public indexable routes identified | **PARTIAL** | Public indexable page routes exist for both locales, but the sitemap/public implementation uses mock service data and a CMS route mix: [src/app/[locale]/services/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/page.tsx), [src/app/[locale]/doctors/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/doctors/page.tsx), [src/app/[locale]/gallery/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/gallery/page.tsx) | Application code: classify and synchronize actual routes/CMS pages. |
| Private, login, API, and technical routes identified | **VERIFIED** | Admin pages are protected; `/api/admin/*`, `/api/cron/*`, `/api/webhooks/*`, upload, and media routes are technical/private. | Add page/API-specific Noindex/robots behavior and verify live responses. |
| Staging/preview index protection | **MANUAL CHECK** | No deployment config or environment-aware global preview/Noindex rule was found. | Hosting/manual: protect staging/preview hosts and ensure no global production Noindex. |

### Phase 2 — Crawling, indexing, and URL management

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Dynamic sitemap at `/sitemap.xml` | **PARTIAL** | Next sitemap implementation exists and emits absolute URLs when `NEXT_PUBLIC_SITE_URL` is set. It is not synchronized to real CMS/status data and uses build-time `new Date()`. [src/app/sitemap.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/sitemap.ts) | Application code: CMS-backed entries and meaningful lastmod. Manual: inspect live XML. |
| Sitemap excludes private routes and non-indexable URLs | **VERIFIED** | Source output contains only locale public/static/mock service routes; no admin/API routes. | Re-validate against deployed CMS and live output. |
| Robots.txt present and references sitemap | **PARTIAL** | Robots implementation exists and disallows `/admin` and `/private`. It falls back to localhost and does not protect via Noindex. [src/app/robots.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/robots.ts) | Application code: production sitemap validation and remove/refine unnecessary admin Disallow; add admin Noindex. Hosting: configure canonical domain. |
| Login/admin Noindex | **MISSING** | No visible admin/login metadata or X-Robots-Tag was found. `/admin` is disallowed in robots.txt. | Application code: add explicit Noindex; avoid Disallow if crawlers must read it. |
| Public canonical URLs | **PARTIAL** | Static and detail pages use centralized absolute canonicals. Domain correctness depends on `NEXT_PUBLIC_SITE_URL`; root locale layout does not itself set a canonical and root global metadata canonicals every inherited page to `baseUrl`. [src/app/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/layout.tsx), [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts) | Application code: resolve localhost fallback and verify Next metadata inheritance (external rendered-output check). |
| Canonical consistency across hrefs, sitemap, and redirect targets | **MANUAL CHECK** | Source values are centralized in `siteConfig` and metadata helpers, but live domain/trailing-slash/redirect behavior is not verifiable from source. | Hosting/application: choose one domain/slash format and test live HTML, sitemap, headers, and redirects. |
| 404 and permanent/temporary redirects | **PARTIAL** | Dynamic service and locale pages call `notFound()` for missing content, and root redirects to `/en`, but no custom `not-found.tsx`, `error.tsx`, or explicit permanent URL migration redirect map was found. [src/app/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/page.tsx), [next.config.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/next.config.ts) | Application code: add branded 404/appropriate error pages and an explicit old-URL map if migrating. Hosting: implement HTTPS/apex/www redirects and verify status codes. |
| Redirect chains/loops | **MANUAL CHECK** | No repository evidence of an HTTP redirect chain or loop, but only live response headers can establish this. | Hosting/manual: test canonical, www, HTTP, old-domain, and localized URLs. |

### Phase 3 — On-page SEO

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Unique title and description per public page | **VERIFIED** | Static and service detail pages have localized metadata; locale sections use centralized page definitions. [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts), [src/app/[locale]/services/[slug]/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/[slug]/page.tsx) | Live verify one rendered title/description/canonical per route. |
| Dynamic doctor/gallery CMS metadata | **PARTIAL** | Doctor/gallery pages use fixed page metadata; database content is rendered, but no doctor or gallery detail/SEO routes exist. [src/app/[locale]/doctors/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/doctors/page.tsx), [src/app/[locale]/gallery/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/gallery/page.tsx) | Application code: add per-record SEO only if detail routes are intended. CMS content: add validated alt/SEO fields where appropriate. |
| CMS SEO fields are used | **PARTIAL** | Prisma stores `seoTitle`/`seoDescription` for services, doctors, and blog posts, but source search found no public-page use of these fields. [prisma/schema.prisma](/home/moutaz/Desktop/Projects/damascus-dental-clinic/prisma/schema.prisma) | Application code: wire fields into metadata or remove unused fields. |
| Semantic headings and page structure | **MANUAL CHECK** | Main, nav, section, footer, and heading patterns exist in source, but rendered heading order across every page was not externally inspected. | Manual/browser: run rendered-page heading and accessibility review. |
| Content, medical claims, and keyword intent | **MANUAL CHECK** | Localized content is extensive, but the standards warn against unsupported claims. Several price, treatment-duration, recovery, and success/performance phrases are hard-coded and require medical/business approval. [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts), [src/app/[locale]/about/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/about/page.tsx) | Business/manual: verify every clinical claim, credential, price statement, treatment claim, and opening hour. |
| Open Graph/Twitter metadata | **VERIFIED** | Localized page metadata includes OG/Twitter and page-specific/service images. [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts), [src/app/[locale]/services/[slug]/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/[slug]/page.tsx) | Live verify absolute image URLs and crawler previews. |

### Phase 4 — Image and media SEO

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Next.js image optimization | **VERIFIED** | Public UI primarily uses `next/image`, lazy/loading sizes are provided, and the hero has priority for the first image. [src/components/website/HeroSection.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/HeroSection.tsx), [src/components/website/ServiceCard.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/ServiceCard.tsx) | Live verify optimized formats, dimensions, broken URLs, and LCP priority. |
| Meaningful alt text | **PARTIAL** | Many meaningful alt values exist, but the hero fallback is generic “Dental background,” and CMS gallery alt text is generated from title/index rather than actual media-specific descriptions. [src/components/website/HeroSection.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/HeroSection.tsx), [src/components/website/GalleryGrid.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/GalleryGrid.tsx) | Application/CMS: allow meaningful media alt text and improve generic fallback/hero alt; decorative images should use empty alt. |
| Dynamic CMS image management | **PARTIAL** | Gallery and doctor database models store URLs, but no gallery image alt or doctor/detail SEO image alt model field is evident. | Application/CMS: add alt text fields and validate uploaded image content. |
| Image delivery and responsive delivery | **PARTIAL** | Upload routes and Next image delivery exist, but private/public exposure, format, cache headers, and live broken-asset behavior were not verified. [src/app/uploads/[filename]/route.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/uploads/[filename]/route.ts) | Application/manual: test cache headers and asset URLs; add image sitemap only if image search is a meaningful channel. |

### Phase 5 — Internal links and site architecture

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Crawlable navigation and locale switching | **VERIFIED** | Header, footer, service cards, and language switch use real Next `<Link>`/href URLs. [src/components/website/Header.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/Header.tsx), [src/components/website/LanguageSwitch.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/LanguageSwitch.tsx), [src/components/website/Footer.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/Footer.tsx) | Live verify no broken links and no missing localized equivalents. |
| Breadcrumbs | **VERIFIED** | Visible breadcrumbs and BreadcrumbList JSON-LD exist on deep/static pages. [src/components/website/Breadcrumbs.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/Breadcrumbs.tsx), [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts) | Browser/schema validate rendered output. |
| Contextual/orphan pages | **PARTIAL** | Static navigation links major pages; service cards link detail pages, but no public blog route or category route exists in the source inventory. | Application/manual: connect orphan CMS records, if any, and remove/redirect unused routes. |

### Phase 6 — Technical SEO and performance

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Server rendering/public content discoverability | **VERIFIED** | Public content is rendered in App Router Server Components; locale static parameters and dynamic Prisma content are server-side. | Live HTML/crawler check is required. |
| Mobile responsiveness | **MANUAL CHECK** | Responsive Tailwind/Next components exist, but no live viewport testing was performed. | Manual: test mobile/tablet/desktop and horizontal overflow. |
| Core Web Vitals | **MANUAL CHECK** | `next/font`, `next/image`, priority loading, and dimensions/sizes are used, but real LCP/INP/CLS field data is unavailable. | Manual: PageSpeed/Search Console/mobile and desktop field tests. |
| HTTPS, mixed content, private-route security | **PARTIAL** | Source uses HTTPS external assets and server-side admin authorization. HTTPS, mixed-content, and deployment headers are outside source. [src/lib/auth/index.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/lib/auth/index.ts) | Hosting: enforce HTTPS and headers. Security remains server-side. |

### Phase 7 — Structured data

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| JSON-LD organization/site/page/schema | **VERIFIED** | Organization, WebSite, WebPage variants, BreadcrumbList, FAQ, MedicalProcedure, Physician, and Local/Medical clinic blocks are implemented. [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts), [src/app/[locale]/services/[slug]/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/[slug]/page.tsx) | Manual/live: Rich Results and Schema validation. |
| Schema matches visible content and actual business information | **PARTIAL** | Schema includes address, geo, phone, opening hours, founder, credentials, and aggregate rating. Some values require business verification; aggregate rating is derived from the visible/mock testimonial array. [src/app/[locale]/about/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/about/page.tsx), [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts) | Business/manual: verify address, phone, opening hours, credentials, ratings/review source, and remove unsupported structured data if no visible/valid basis. |
| No duplicate/conflicting schema | **MANUAL CHECK** | Organization/WebSite blocks are repeated across several pages and extra page-specific blocks exist, but no live rendered-output duplicate audit was performed. | Manual/live: validate rendered HTML and remove duplicate or conflicting entities. |

### Phase 8 — International and multilingual SEO

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Arabic/English localized routes | **VERIFIED** | `/ar/*` and `/en/*` routes are generated via locale layout/static params. | Live verify every route pair and fallback behavior. |
| HTML language and direction | **PARTIAL** | Inner locale layout sets RTL/LTR, but root `<html lang="en">` is static and was not changed dynamically for `/ar`. [src/app/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/layout.tsx), [src/app/[locale]/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/layout.tsx) | Application code: set `<html lang>` and `dir` dynamically per locale at the appropriate layout or server response. |
| Hreflang on static pages | **VERIFIED** | Central metadata emits `ar-SY`, `en`, and `x-default` pairs. [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts) | Live verify self-references and bidirectional alternates. |
| Hreflang on service detail pages | **PARTIAL** | Service detail metadata includes canonical/hreflang, but it constructs alternate URLs with the same slug for both locales. If Arabic and English slugs differ, alternates may point to invalid or mismatched content. [src/app/[locale]/services/[slug]/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/[slug]/page.tsx) | Application code: derive each locale’s actual localized slug and only emit true equivalent pairs. |
| Language switcher and canonical correspondence | **PARTIAL** | Switcher preserves the path and replaces locale; that is correct for matching routes but not for genuinely different localized slugs. [src/components/website/LanguageSwitch.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/components/website/LanguageSwitch.tsx) | Application code: map equivalent slugs when locale-specific slugs exist. |

### Phase 9 — Local SEO and business visibility

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Consistent clinic name/address/phone | **PARTIAL** | Name, Al-Mazraa address, phone, email, geo, and social values are centralized. [src/data/site.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/site.ts), [src/data/seo.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/data/seo.ts) | Business/manual: verify them against the real location and operating details. |
| LocalBusiness/MedicalClinic schema and contact page | **VERIFIED** | Local entity, geo, contact point, phone, address, map link, opening hours, and contact page are present. | Live/schema validate and keep values consistent with the website and GBP. |
| Google Business Profile and local citations | **MANUAL CHECK** | No repository evidence establishes GBP ownership or external citations. | Google account/manual: claim/verify profile, confirm map pin, categories, hours, services, photos, and citation consistency. |

### Phase 10 — Off-page SEO and authority

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Backlink strategy implementation | **NOT APPLICABLE** | There is no source-level backlink acquisition mechanism; none can be verified. | Manual SEO: pursue legitimate healthcare directories, professional partnerships, digital PR, and original clinic content; prohibit purchased or spam links. |
| Existing referring domains/brand mentions | **MANUAL CHECK** | No external backlink or brand-mention data was available. | Manual: inspect Search Console and backlink tools authorized for the domain. |

### Phase 11 — Analytics and search performance

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| GA4 source integration | **VERIFIED** | GA4 `G-8FETH3B32C` is loaded via `next/script` in the root layout. [src/app/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/layout.tsx) | Manual account: verify this is the correct production property and remove it from non-production domains. |
| GA4 duplicate or consent behavior | **MANUAL CHECK** | One visible gtag initialization exists in source. Consent mode, privacy notices, and duplicate deployment-level injection were not established. | Manual/application: verify live page tags and implement consent where legally/operationally required. |
| GA4 server-side reporting/admin dashboard | **PARTIAL** | GA Data API integration and admin dashboard route exist, with property ID/email/private key environment variables. [src/lib/analytics.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/lib/analytics.ts), [.env.example](/home/moutaz/Desktop/Projects/damascus-dental-clinic/.env.example) | Manual Google account: verify property ID, service account permissions, credentials, and that reports populate. |
| Google Search Console | **MANUAL CHECK** | No verification tag, DNS, account, or sitemap submission evidence is present. | Google account/manual: verify canonical domain, submit sitemap, inspect indexing/crawling, and monitor migrations. |
| Conversion/appointment measurement | **PARTIAL** | GA4 loads, but no visible custom conversion/event configuration for appointments or forms was found in source. | Manual/application: define conversions and implement validated events for appointment/contact success, not page views. |

### Phase 12 — Development and implementation rules

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| SEO metadata centralized and maintainable | **VERIFIED** | Public static metadata and schemas are centralized in `src/data/seo.ts` with locale-specific entries. | Add CMS metadata for database-driven detail pages only when needed. |
| Separate production URL from localhost/preview | **MISSING** | Multiple fallbacks use localhost, and no environment-aware preview block was found. [.env.example](/home/moutaz/Desktop/Projects/damascus-dental-clinic/.env.example), [src/app/layout.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/layout.tsx), [src/app/robots.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/robots.ts) | Application/hosting: require an HTTPS canonical URL for production and globally noindex previews/staging. |
| Preserve existing public URLs/migration redirects | **PARTIAL** | Source has no repository redirect map for old URLs. Any migration depends on business URL mapping. | Application/DNS/manual: establish and test the old-to-new URL map before changing domains. |
| CMS cache revalidation | **PARTIAL** | Doctors and gallery revalidate locale routes; service mutations revalidate `/services` and `/`, not `/ar/services` or `/en/services`. [src/app/api/admin/services/route.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/api/admin/services/route.ts), [src/app/api/admin/doctors/route.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/api/admin/doctors/route.ts), [src/app/api/admin/gallery/route.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/api/admin/gallery/route.ts) | Application code: revalidate correct public locale paths, sitemap, and metadata/data caches; verify deleted/unpublished content disappears. |

### Phase 13 — SEO validation and testing

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Rendered metadata/canonical/robots output | **MANUAL CHECK** | Source implementations exist but live rendered HTML was not and is not being claimed as tested. | Manual: use deployed live URL inspection and browser DevTools/crawler tools. |
| Sitemap/canonical/redirect agreement | **MANUAL CHECK** | Central helpers suggest consistency, but production URL and host behavior are unknown. | Manual: crawl live sitemap and compare canonical, status, robots, and hreflang. |
| Indexing and private route behavior | **MANUAL CHECK** | Server auth exists; live status/noindex/API exposure is not source-verifiable. | Manual: test admin/login/API responses unauthenticated and with crawler user agents. |
| Structured data validation | **MANUAL CHECK** | JSON-LD implementations exist. No live Rich Results/Schema validation was run. | Manual: run authorized Schema/Rich Results validation on live representative pages. |
| Broken links/images/status codes | **MANUAL CHECK** | Source routes exist, but live HTTP behavior and assets are unknown. | Manual: crawl production and staging with an approved crawler. |
| Core Web Vitals and Lighthouse | **MANUAL CHECK** | No external field or lab result exists in repository evidence. | Manual: run PageSpeed and Search Console CWV on real URLs. |

### Phase 14 — Final deliverable and remaining work

| Requirement | Status | Evidence / finding | Correction / owner |
|---|---|---|---|
| Final project assessment delivered | **VERIFIED** | This audit provides source-evidence findings, code issues, external-account needs, and manual work. | No code implementation requested. |
| Live validation results | **MISSING** | No live crawl, GSC, GA, DNS, or hosting evidence was requested or available. | Manual/hosting/Google account work remains. |
| Business SEO decisions | **MANUAL CHECK** | Canonical domain, migration URL map, address/phone/hours, credentials, claims, ratings, and keyword priorities require owner approval. | Business owner to approve canonical/domain and factual content. |

## CMS and dynamic-content findings

- **Doctors:** published Prisma records feed `/ar/doctors` and `/en/doctors`; fixed page metadata is reused for the list page. Status filtering exists. [src/lib/services/doctors.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/lib/services/doctors.ts)
- **Gallery:** published Prisma albums feed the gallery. Album detail pages and per-album metadata/sitemap entries do not exist. [src/lib/services/gallery.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/lib/services/gallery.ts)
- **Services:** public detail/list pages use `src/data/mock/services.ts`, while Prisma service records exist in CMS. This creates a likely CMS/public source-of-truth mismatch. [src/app/[locale]/services/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/page.tsx), [src/app/[locale]/services/[slug]/page.tsx](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/app/[locale]/services/[slug]/page.tsx), [src/lib/services/service.service.ts](/home/moutaz/Desktop/Projects/damascus-dental-clinic/src/lib/services/service.service.ts)
- **FAQ/testimonials/blog:** Prisma models exist for FAQ, testimonial, and blog. [prisma/schema.prisma](/home/moutaz/Desktop/Projects/damascus-dental-clinic/prisma/schema.prisma) The source inventory shows no public blog route and no public CMS-backed FAQ/testimonial source, so any indexing strategy for them is not yet implemented.
- **CMS SEO fields:** service/doctor/blog translation models include SEO title/description fields, but public metadata currently uses static `src/data/seo.ts` or service mock rich content rather than those fields.

## Recommended correction split

### Fixable in application code

- Set or require a validated HTTPS `NEXT_PUBLIC_SITE_URL`; remove localhost fallbacks from SEO outputs.
- Dynamically set `<html lang>`/`dir` and add explicit admin/login Noindex metadata.
- Build sitemap from actual published CMS records with real `updatedAt/publishedAt`.
- Replace `new Date()` lastmod with meaningful content timestamps.
- Fix localized service slugs and hreflang mapping.
- Use CMS `seoTitle`/`seoDescription` and translated rich content consistently.
- Decide whether services, doctors, and gallery should be mock-backed or CMS-backed, then make public rendering and sitemap use one source.
- Revalidate locale public paths and sitemap when CMS content changes.
- Add custom 404/error pages and remove/redirect stale routes.
- Improve CMS alt text fields and generic image alt text.
- Add actual GA4 conversion events and privacy/consent behavior.
- Add noindex to all private/auth-only HTML if not already blocked in another deployment layer.

### Requires DNS, hosting, or Google account access

- Choose and enforce the canonical production hostname (`www`/apex/HTTP/HTTPS).
- Implement old-domain and old-URL 301/308 migration redirects and verify no chains.
- Protect staging/preview deployments with auth or Noindex.
- Verify DNS, CDN headers, HTTPS certificates, mixed content, robots/sitemap exposure, status codes, and cache behavior.
- Verify GA4 property ID and service account; grant/validate Search Console; submit sitemap.
- Claim/verify Google Business Profile and Google Maps presence.
- Obtain live Search Console, GA4, PageSpeed, Rich Results, and backlink data.

### Requires manual business or SEO work

- Approve the canonical domain and URL migration map.
- Verify clinic name, address, phone, email, opening hours, geographic area, qualifications, and local categories.
- Verify all medical/clinical claims, prices, review content, ratings, and success/treatment-duration statements.
- Complete keyword/search-intent and internal-link strategy with authorized SEO tools.
- Build the local citation/backlink and original-content plan.
- Maintain a real redirect/404 process and annual or campaign-based content review.
