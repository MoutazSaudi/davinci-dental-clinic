export const dynamic = "force-dynamic";

import BlogAdminClient from "./BlogAdminClient";
import { requirePermissionServer } from "@/lib/auth";

export default async function BlogsAdminPage() {
  await requirePermissionServer("BLOGS");
  return (
    <div className="container mx-auto">
      <BlogAdminClient />
    </div>
  );
}
