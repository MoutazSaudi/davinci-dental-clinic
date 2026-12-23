export const dynamic = "force-dynamic";

import React from "react";
import { requirePermissionServer } from "@/lib/auth";
import { getDoctorsForSelect } from "@/lib/services/select";
import AccountsAdminClient from "./AccountsAdminClient";

export default async function AccountsPage() {
  const session = await requirePermissionServer("ACCOUNTS");
  const doctors = await getDoctorsForSelect();
  return (
    <div className="container mx-auto">
      <AccountsAdminClient
        currentUserId={session.user.id}
        currentUserRole={session.user.role}
        currentPermissions={session.user.permissions}
        doctors={doctors}
      />
    </div>
  );
}