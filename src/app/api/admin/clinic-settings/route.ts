import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermissionApi } from "@/lib/auth";
import { saveClinicSettings } from "@/lib/services/clinic-settings.service";
import { clinicSettingsSchema } from "@/lib/validations/clinic-settings";

export const dynamic = "force-dynamic";
const confirmedSettingsSchema = z.object({
  confirmation: z.literal("CONFIRM"),
  settings: clinicSettingsSchema,
}).strict();

export async function PUT(request: Request) {
  const auth = await requirePermissionApi("CLINIC_SETTINGS");
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = confirmedSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "confirmation_or_settings_invalid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const settings = await saveClinicSettings(parsed.data.settings);
    revalidatePath("/[locale]", "layout");
    revalidatePath("/admin/settings/contact");
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Failed to save clinic contact settings", error);
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }
}
