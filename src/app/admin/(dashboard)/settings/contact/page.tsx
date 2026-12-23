import ClinicSettingsClient from "@/components/admin/ClinicSettingsClient";
import { requirePermissionServer } from "@/lib/auth";
import { getClinicSettings } from "@/lib/services/clinic-settings.service";

export const dynamic = "force-dynamic";

export default async function ClinicContactSettingsPage() {
  await requirePermissionServer("CLINIC_SETTINGS");
  const settings = await getClinicSettings();

  return <ClinicSettingsClient initialSettings={settings} />;
}
