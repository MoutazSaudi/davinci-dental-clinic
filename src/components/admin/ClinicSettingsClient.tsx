"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useAdminT } from "@/app/hooks/useAdminT";
import {
  clinicSettingsSchema,
  type ClinicSettingsData,
} from "@/lib/validations/clinic-settings";

const INPUT_CLASS =
  "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[var(--color-foreground)]";
const BUTTON_CLASS =
  "rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium hover:bg-[var(--color-background-soft)] disabled:cursor-not-allowed disabled:opacity-50";

function Field({
  label,
  value,
  onChange,
  type = "text",
  dir,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        className={INPUT_CLASS}
        type={type}
        dir={dir}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-xl border border-[var(--color-border)] p-4 sm:p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function ClinicSettingsClient({
  initialSettings,
}: {
  initialSettings: ClinicSettingsData;
}) {
  const { t, locale } = useAdminT();
  const copy = t.clinicSettings;
  const [settings, setSettings] = useState(initialSettings);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateSettings(updater: (current: ClinicSettingsData) => ClinicSettingsData) {
    setSettings(updater);
    setError("");
    setSuccess("");
  }

  function updateField<K extends keyof ClinicSettingsData>(
    key: K,
    value: ClinicSettingsData[K]
  ) {
    updateSettings((current) => ({ ...current, [key]: value }));
  }

  function updateAddress(
    key: "addressAr" | "addressEn" | "streetAddressAr" | "streetAddressEn" | "localityAr" | "localityEn",
    value: string
  ) {
    updateField(key, value);
  }

  function updateSocial(
    key: "facebook" | "instagram" | "youtube",
    value: string
  ) {
    updateSettings((current) => ({
      ...current,
      social: { ...current.social, [key]: value },
    }));
  }

  function updateOtherSocial(
    index: number,
    key: "label" | "url",
    value: string
  ) {
    updateSettings((current) => ({
      ...current,
      social: {
        ...current.social,
        other: current.social.other.map((link, linkIndex) =>
          linkIndex === index ? { ...link, [key]: value } : link
        ),
      },
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = clinicSettingsSchema.safeParse(settings);
    if (!parsed.success) {
      setError(copy.invalid);
      setSuccess("");
      return;
    }
    setSettings(parsed.data);
    setError("");
    setSuccess("");
    setConfirmText("");
    setConfirmOpen(true);
  }

  async function saveConfirmed() {
    if (confirmText !== "CONFIRM" || saving) return;
    const parsed = clinicSettingsSchema.safeParse(settings);
    if (!parsed.success) {
      setError(copy.invalid);
      setConfirmOpen(false);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/clinic-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "CONFIRM", settings: parsed.data }),
      });
      if (response.status === 401) {
        setError(copy.unauthorized);
      } else if (response.status === 403) {
        setError(copy.forbidden);
      } else if (!response.ok) {
        setError(response.status === 400 ? copy.invalid : copy.failed);
      } else {
        setSettings(parsed.data);
        setSuccess(copy.success);
        setConfirmOpen(false);
        setConfirmText("");
      }
    } catch {
      setError(copy.failed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{copy.title}</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">{copy.description}</p>
      </header>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Section title={copy.primaryPhone}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={copy.primaryPhone} value={settings.primaryPhone} dir="ltr" onChange={(value) => updateField("primaryPhone", value)} />
            <Field label={copy.officialEmail} type="email" value={settings.officialEmail} dir="ltr" onChange={(value) => updateField("officialEmail", value)} />
            <Field label={copy.whatsappNumber} value={settings.whatsappNumber} dir="ltr" onChange={(value) => updateField("whatsappNumber", value)} />
            <Field label={copy.whatsappLink} value={settings.whatsappLink} dir="ltr" onChange={(value) => updateField("whatsappLink", value)} />
          </div>
          <div className="space-y-3">
            <h3 className="font-medium">{copy.additionalPhones}</h3>
            {settings.additionalPhones.map((phone, index) => (
              <div className="flex items-end gap-2" key={`phone-${index}`}>
                <div className="flex-1">
                  <Field
                    label={`${copy.additionalPhones} ${index + 1}`}
                    value={phone}
                    dir="ltr"
                    onChange={(value) =>
                      updateSettings((current) => ({
                        ...current,
                        additionalPhones: current.additionalPhones.map((item, itemIndex) =>
                          itemIndex === index ? value : item
                        ),
                      }))
                    }
                  />
                </div>
                <button
                  type="button"
                  className={BUTTON_CLASS}
                  onClick={() =>
                    updateSettings((current) => ({
                      ...current,
                      additionalPhones: current.additionalPhones.filter((_, itemIndex) => itemIndex !== index),
                    }))
                  }
                >
                  {copy.remove}
                </button>
              </div>
            ))}
            <button
              type="button"
              className={BUTTON_CLASS}
              onClick={() => updateSettings((current) => ({
                ...current,
                additionalPhones: [...current.additionalPhones, ""],
              }))}
            >
              {copy.addPhone}
            </button>
          </div>
        </Section>

        <Section title={copy.addressAr}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={copy.addressAr} value={settings.addressAr} onChange={(value) => updateAddress("addressAr", value)} />
            <Field label={copy.addressEn} value={settings.addressEn} dir="ltr" onChange={(value) => updateAddress("addressEn", value)} />
            <Field label={copy.streetAddressAr} value={settings.streetAddressAr} onChange={(value) => updateAddress("streetAddressAr", value)} />
            <Field label={copy.streetAddressEn} value={settings.streetAddressEn} dir="ltr" onChange={(value) => updateAddress("streetAddressEn", value)} />
            <Field label={copy.localityAr} value={settings.localityAr} onChange={(value) => updateAddress("localityAr", value)} />
            <Field label={copy.localityEn} value={settings.localityEn} dir="ltr" onChange={(value) => updateAddress("localityEn", value)} />
            <Field label={copy.countryCode} value={settings.countryCode} dir="ltr" onChange={(value) => updateField("countryCode", value)} />
          </div>
        </Section>

        <Section title={copy.googleMapsUrl}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={copy.googleMapsUrl} value={settings.googleMapsUrl} dir="ltr" onChange={(value) => updateField("googleMapsUrl", value)} />
            <Field label={copy.googleMapsEmbedUrl} value={settings.googleMapsEmbedUrl} dir="ltr" onChange={(value) => updateField("googleMapsEmbedUrl", value)} />
            <Field
              label={copy.latitude}
              type="number"
              value={Number.isNaN(settings.latitude) ? "" : settings.latitude}
              dir="ltr"
              onChange={(value) => updateField("latitude", value === "" ? Number.NaN : Number(value))}
            />
            <Field
              label={copy.longitude}
              type="number"
              value={Number.isNaN(settings.longitude) ? "" : settings.longitude}
              dir="ltr"
              onChange={(value) => updateField("longitude", value === "" ? Number.NaN : Number(value))}
            />
          </div>
        </Section>

        <Section title={copy.facebook}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={copy.facebook} value={settings.social.facebook} dir="ltr" onChange={(value) => updateSocial("facebook", value)} />
            <Field label={copy.instagram} value={settings.social.instagram} dir="ltr" onChange={(value) => updateSocial("instagram", value)} />
            <Field label={copy.youtube} value={settings.social.youtube} dir="ltr" onChange={(value) => updateSocial("youtube", value)} />
          </div>
          <div className="space-y-3">
            <h3 className="font-medium">{copy.otherSocial}</h3>
            {settings.social.other.map((link, index) => (
              <div className="grid items-end gap-2 md:grid-cols-[1fr_2fr_auto]" key={`social-${index}`}>
                <Field label={copy.socialLabel} value={link.label} onChange={(value) => updateOtherSocial(index, "label", value)} />
                <Field label={copy.socialUrl} value={link.url} dir="ltr" onChange={(value) => updateOtherSocial(index, "url", value)} />
                <button
                  type="button"
                  className={BUTTON_CLASS}
                  onClick={() => updateSettings((current) => ({
                    ...current,
                    social: {
                      ...current.social,
                      other: current.social.other.filter((_, itemIndex) => itemIndex !== index),
                    },
                  }))}
                >
                  {copy.remove}
                </button>
              </div>
            ))}
            <button
              type="button"
              className={BUTTON_CLASS}
              onClick={() => updateSettings((current) => ({
                ...current,
                social: { ...current.social, other: [...current.social.other, { label: "", url: "" }] },
              }))}
            >
              {copy.addSocial}
            </button>
          </div>
        </Section>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{success}</p>}
        <button type="submit" className={BUTTON_CLASS}>{copy.save}</button>
      </form>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="clinic-settings-confirm-title"
            className="w-full max-w-md space-y-4 rounded-xl bg-[var(--color-surface)] p-5 text-[var(--color-foreground)] shadow-xl"
          >
            <h2 id="clinic-settings-confirm-title" className="text-lg font-semibold">{copy.confirmTitle}</h2>
            <p className="text-sm">{copy.confirmDescription}</p>
            <input
              className={INPUT_CLASS}
              autoFocus
              dir="ltr"
              value={confirmText}
              placeholder={copy.confirmPlaceholder}
              onChange={(event) => setConfirmText(event.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={BUTTON_CLASS}
                disabled={saving}
                onClick={() => {
                  setConfirmOpen(false);
                  setConfirmText("");
                }}
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                className={BUTTON_CLASS}
                disabled={confirmText !== "CONFIRM" || saving}
                onClick={saveConfirmed}
              >
                {saving ? t.common.saving : copy.confirmSave}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
