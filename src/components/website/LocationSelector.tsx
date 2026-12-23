"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { Locale } from "@/lib/i18n";
import styles from "./LocationSelector.module.css";

const PREFERENCE_KEY = "amal-location-preference-v1";
const ABU_DHABI_URL = "https://davincidental.ae/";
const OPEN_LOCATION_SELECTOR_EVENT = "amal:open-location-selector";

type LocationSelectorProps = {
  locale: Locale;
  clinicCity: string;
  clinicCountry: string;
};

type LocationOption = "damascus" | "abu-dhabi";

/**
 * Allows other client components to reopen the location selector.
 */
export function openLocationSelector() {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new Event(OPEN_LOCATION_SELECTOR_EVENT)
  );
}

export function LocationSelector({
  locale,
  clinicCity,
  clinicCountry,
}: LocationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  const damascusButtonRef = useRef<HTMLButtonElement>(null);
  const abuDhabiButtonRef = useRef<HTMLButtonElement>(null);

  const isArabic = locale === "ar";

  // Automatically open the selector only for first-time visitors.
  useEffect(() => {
    let preference: string | null = null;

    try {
      preference = window.localStorage.getItem(PREFERENCE_KEY);
    } catch {
      // Continue without persistence if storage is unavailable.
    }

    if (preference === "damascus" || preference === "abu-dhabi") {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setIsOpen(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Allow other components to reopen the selector at any time.
  useEffect(() => {
    function handleOpen() {
      setIsSelecting(false);
      setIsOpen(true);
    }

    window.addEventListener(
      OPEN_LOCATION_SELECTOR_EVENT,
      handleOpen
    );

    return () => {
      window.removeEventListener(
        OPEN_LOCATION_SELECTOR_EVENT,
        handleOpen
      );
    };
  }, []);

  // Lock body scrolling and manage keyboard focus.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      damascusButtonRef.current?.focus({
        preventScroll: true,
      });
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;

      if (
        previouslyFocused &&
        previouslyFocused !== document.body &&
        previouslyFocused.isConnected
      ) {
        previouslyFocused.focus({
          preventScroll: true,
        });
      }
    };
  }, [isOpen]);

  function chooseLocation(location: LocationOption) {
    if (isSelecting) return;

    setIsSelecting(true);

    try {
      window.localStorage.setItem(PREFERENCE_KEY, location);
    } catch {
      // Navigation and selection should still work without storage.
    }

    if (location === "abu-dhabi") {
      window.location.assign(ABU_DHABI_URL);
      return;
    }

    setIsOpen(false);
  }

  function handleDialogKeyDown(
    event: KeyboardEvent<HTMLElement>
  ) {
    if (event.key === "Escape") {
      // A location must be selected before entering the website.
      event.preventDefault();
      return;
    }

    if (event.key !== "Tab") return;

    const firstButton = damascusButtonRef.current;
    const lastButton = abuDhabiButtonRef.current;

    if (!firstButton || !lastButton) return;

    if (
      event.shiftKey &&
      document.activeElement === firstButton
    ) {
      event.preventDefault();
      lastButton.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === lastButton
    ) {
      event.preventDefault();
      firstButton.focus();
    }
  }

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <section
        id="location-selector-dialog"
        aria-describedby="location-selector-description"
        aria-labelledby="location-selector-title"
        aria-modal="true"
        className={styles.dialog}
        dir={isArabic ? "rtl" : "ltr"}
        onKeyDown={handleDialogKeyDown}
        role="dialog"
      >
        <div
          aria-hidden="true"
          className={styles.topAccent}
        />

        <div
          aria-hidden="true"
          className={styles.backgroundGlow}
        />

        {/* Header */}
        <header className={styles.header}>
          <div className={styles.brandMark}>
            <span className={styles.brandDot} />
            <span>AMAL DENTAL CLINIC</span>
          </div>

          <p className={styles.eyebrow}>
            {isArabic
              ? "اختر وجهتك"
              : "SELECT YOUR DESTINATION"}
          </p>

          <h2
            id="location-selector-title"
            className={styles.title}
          >
            {isArabic
              ? "أين تود زيارة الدكتور مهند سعودي؟"
              : "Where would you like to visit Dr. Mouhannad Saudi?"}
          </h2>

          <p
            id="location-selector-description"
            className={styles.description}
          >
            {isArabic
              ? "اختر موقع العيادة المناسب لك."
              : "Choose the clinic location that works best for you."}
          </p>

          <div
            aria-hidden="true"
            className={styles.headingDivider}
          >
            <span />
            <span />
            <span />
          </div>
        </header>

        {/* Location Cards */}
        <div className={styles.locations}>
          {/* Damascus */}
          <button
            ref={damascusButtonRef}
            type="button"
            disabled={isSelecting}
            aria-label={
              isArabic
                ? `اختيار ${clinicCity}، عيادة أمل للأسنان`
                : `Choose ${clinicCity}, Amal Dental Clinic`
            }
            className={`${styles.locationCard} ${styles.damascusCard}`}
            onClick={() => chooseLocation("damascus")}
          >
            <span className={styles.cardHeader}>
              <span className={styles.countryLabel}>
                <span className={styles.statusDot} />
                {clinicCountry}
              </span>

              <span className={styles.cardNumber}>01</span>
            </span>

            <span
              className={styles.mapStage}
              aria-hidden="true"
            >
              <span className={styles.mapHalo} />

              <span
                className={`${styles.mapShape} ${styles.syriaMap}`}
              />

              <span className={styles.mapPin}>
                <LocationPinIcon />
              </span>
            </span>

            <span className={styles.cardInfo}>
              <span className={styles.cityName}>
                {clinicCity}
              </span>

              <span className={styles.clinicName}>
                Amal Dental Clinic
              </span>
            </span>

            <span className={styles.cardAction}>
              {isArabic
                ? "زيارة عيادة أمل"
                : "Visit Amal Clinic"}
              <ArrowIcon />
            </span>
          </button>

          {/* Abu Dhabi */}
          <button
            ref={abuDhabiButtonRef}
            type="button"
            disabled={isSelecting}
            aria-label={
              isArabic
                ? "اختيار أبوظبي، Davinci Dental Clinic"
                : "Choose Abu Dhabi, Davinci Dental Clinic"
            }
            className={`${styles.locationCard} ${styles.abuDhabiCard}`}
            onClick={() => chooseLocation("abu-dhabi")}
          >
            <span className={styles.cardHeader}>
              <span className={styles.countryLabel}>
                <span className={styles.statusDot} />

                {isArabic
                  ? "الإمارات العربية المتحدة"
                  : "UNITED ARAB EMIRATES"}
              </span>

              <span className={styles.cardNumber}>02</span>
            </span>

            <span
              className={styles.mapStage}
              aria-hidden="true"
            >
              <span className={styles.mapHalo} />

              <span
                className={`${styles.mapShape} ${styles.uaeMap}`}
              />

              <span className={styles.mapPin}>
                <LocationPinIcon />
              </span>
            </span>

            <span className={styles.cardInfo}>
              <span className={styles.cityName}>
                {isArabic ? "أبوظبي" : "Abu Dhabi"}
              </span>

              <span className={styles.clinicName}>
                Davinci Dental Clinic
              </span>
            </span>

            <span className={styles.cardAction}>
              {isArabic
                ? "زيارة عيادة دافينشي"
                : "Visit Davinci Clinic"}
              <ArrowIcon />
            </span>
          </button>
        </div>

        {/* Footer */}
        <footer className={styles.footer}>
          <span className={styles.footerLine} />

          <p>
            {isArabic
              ? "نتطلع إلى الترحيب بك في الموقع الذي تختاره"
              : "We look forward to welcoming you."}
          </p>

          <span className={styles.footerLine} />
        </footer>
      </section>
    </div>
  );
}

function LocationPinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M19 10.1c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="10"
        r="2.3"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={`h-4 w-4 ${styles.arrowIcon}`}
    >
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}