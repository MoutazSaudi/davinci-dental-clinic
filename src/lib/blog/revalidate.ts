import { revalidatePath } from "next/cache";

export function revalidateBlogPages() {
  for (const locale of ["en", "ar"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/blog`);
    revalidatePath(`/${locale}/blog/[slug]`, "page");
  }
  revalidatePath("/sitemap.xml");
}
