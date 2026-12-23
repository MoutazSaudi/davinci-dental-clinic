
"use client";

import { useEffect, useRef, useState } from "react";

interface VideoShowcaseProps {
  locale: "ar" | "en";
  src: string;
  poster?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  autoPlayOnView?: boolean;
  aspectRatio?: "9/16" | "4/5" | "3/4" | "16/9" | "4/3" | "21/9" | "1/1";
}

export function VideoShowcase({
  locale,
  src,
  poster,
  eyebrow,
  title,
  description,
  autoPlayOnView = true,
  aspectRatio = "9/16",
}: VideoShowcaseProps) {
  const isArabic = locale === "ar";

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const frameRatioClass = `reel-showcase__frame--${aspectRatio.replace(
    "/",
    "-"
  )}`;

  // Monitor video visibility
  useEffect(() => {
    const container = containerRef.current;

    if (!autoPlayOnView || !container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      {
        threshold: 0.35,
      }
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, [autoPlayOnView]);

  // Automatically play when visible and pause when out of view
  useEffect(() => {
    const video = videoRef.current;

    if (!video || !autoPlayOnView) return;

    if (isInView) {
      video.play().catch(() => {
        // Autoplay may be rejected by the browser.
      });
    } else {
      video.pause();
    }
  }, [isInView, autoPlayOnView]);

  // Track fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        document.fullscreenElement === containerRef.current
      );
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  // Play / Pause
  const togglePlay = async () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
    }
  };

  // Mute / Unmute
  const toggleMute = () => {
    const video = videoRef.current;

    if (!video) return;

    const nextMuted = !video.muted;

    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Fullscreen
  const toggleFullscreen = async () => {
    const container = containerRef.current;

    if (!container) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      }
    } catch {
      // Fullscreen may not be supported or allowed by the browser.
    }
  };

  return (
    <>
      <section
        className="reel-showcase"
        dir={isArabic ? "rtl" : "ltr"}
      >
        {(eyebrow || title || description) && (
          <header className="reel-showcase__header">
            {eyebrow && (
              <p className="reel-showcase__eyebrow">
                <span className="reel-showcase__eyebrow-line" />
                {eyebrow}
                <span className="reel-showcase__eyebrow-line" />
              </p>
            )}

            {title && (
              <h2 className="reel-showcase__title">
                {title}
              </h2>
            )}

            {description && (
              <p className="reel-showcase__description">
                {description}
              </p>
            )}
          </header>
        )}

        <div
          ref={containerRef}
          className={`reel-showcase__frame ${frameRatioClass}`}
        >
          <video
            ref={videoRef}
            className="reel-showcase__video"
            src={src}
            poster={poster}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            aria-label={
              title || (isArabic ? "فيديو العيادة" : "Clinic video")
            }
            onPlay={() => {
              setIsPlaying(true);
              setHasStarted(true);
            }}
            onPause={() => setIsPlaying(false)}
          />

          {/* Cinematic overlay */}
          <div
            className="reel-showcase__gradient"
            aria-hidden="true"
          />

          {/* Center play button */}
          {!hasStarted && (
            <button
              type="button"
              className="reel-showcase__play-big"
              onClick={togglePlay}
              aria-label={isArabic ? "تشغيل الفيديو" : "Play video"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5.14v13.72a1 1 0 0 0 1.5.87l11-6.86a1 1 0 0 0 0-1.74l-11-6.86A1 1 0 0 0 8 5.14Z" />
              </svg>
            </button>
          )}

          {/* Bottom controls */}
          <div className="reel-showcase__controls">
            {/* Play / Pause */}
            <button
              type="button"
              className="reel-showcase__control"
              onClick={togglePlay}
              aria-label={
                isPlaying
                  ? isArabic ? "إيقاف مؤقت" : "Pause"
                  : isArabic ? "تشغيل" : "Play"
              }
              title={
                isPlaying
                  ? isArabic ? "إيقاف مؤقت" : "Pause"
                  : isArabic ? "تشغيل" : "Play"
              }
            >
              {isPlaying ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 5h4v14H7zM15 5h4v14h-4z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5.14v13.72a1 1 0 0 0 1.5.87l11-6.86a1 1 0 0 0 0-1.74l-11-6.86A1 1 0 0 0 8 5.14Z" />
                </svg>
              )}
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              className="reel-showcase__control"
              onClick={toggleMute}
              aria-label={
                isMuted
                  ? isArabic ? "إلغاء الكتم" : "Unmute"
                  : isArabic ? "كتم الصوت" : "Mute"
              }
              aria-pressed={!isMuted}
              title={
                isMuted
                  ? isArabic ? "إلغاء الكتم" : "Unmute"
                  : isArabic ? "كتم الصوت" : "Mute"
              }
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />

                {isMuted ? (
                  <path d="m16 9 5 6m0-6-5 6" />
                ) : (
                  <>
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                  </>
                )}
              </svg>
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              className="reel-showcase__control"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen
                  ? isArabic ? "إنهاء ملء الشاشة" : "Exit fullscreen"
                  : isArabic ? "ملء الشاشة" : "Fullscreen"
              }
              title={
                isFullscreen
                  ? isArabic ? "إنهاء ملء الشاشة" : "Exit fullscreen"
                  : isArabic ? "ملء الشاشة" : "Fullscreen"
              }
            >
              {isFullscreen ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 3v5H3M16 3v5h5M3 16h5v5M21 16h-5v5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </section>

      <style jsx>{`
        /* =========================================
           Reel Showcase — AMAL Design System
           ========================================= */

        .reel-showcase {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.75rem;
        }

        /* Header */

        .reel-showcase__header {
          width: 100%;
          max-width: 680px;
          text-align: center;
          margin-inline: auto;
        }

        .reel-showcase__eyebrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.7rem;
          margin: 0 0 0.85rem;
          color: var(--color-gold, #c5a059);
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          opacity: 1;
        }

        .reel-showcase__eyebrow-line {
          display: block;
          width: 24px;
          height: 1px;
          flex-shrink: 0;
          background: var(--color-gold, #c5a059);
        }

        .reel-showcase__title {
          margin: 0;
          color: var(--color-foreground, #1a1a1a);
          font-size: clamp(1.5rem, 3vw, 2.2rem);
          font-weight: 700;
          line-height: 1.4;
        }

        .reel-showcase__description {
          max-width: 560px;
          margin: 0.75rem auto 0;
          color: var(--color-foreground-muted, #666666);
          font-size: 0.95rem;
          line-height: 1.9;
          opacity: 1;
        }

        /* Video frame */

        .reel-showcase__frame {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          width: min(100%, 400px);
          background: #1a1a1a;
          border: 1px solid rgba(197, 160, 89, 0.22);
          border-radius: var(--radius-2xl, 28px);
          box-shadow: var(--shadow-lg, 0 18px 54px rgba(0, 0, 0, 0.12));
        }

        /* Supported aspect ratios */

        .reel-showcase__frame--9-16 {
          aspect-ratio: 9 / 16;
        }

        .reel-showcase__frame--4-5 {
          aspect-ratio: 4 / 5;
        }

        .reel-showcase__frame--3-4 {
          aspect-ratio: 3 / 4;
        }

        .reel-showcase__frame--16-9 {
          width: min(100%, 850px);
          aspect-ratio: 16 / 9;
        }

        .reel-showcase__frame--4-3 {
          width: min(100%, 850px);
          aspect-ratio: 4 / 3;
        }

        .reel-showcase__frame--21-9 {
          width: min(100%, 1000px);
          aspect-ratio: 21 / 9;
        }

        .reel-showcase__frame--1-1 {
          aspect-ratio: 1 / 1;
        }

        /* Video */

        .reel-showcase__video {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          background: #1a1a1a;
        }

        /* Cinematic gradient */

        .reel-showcase__gradient {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.08) 0%,
            transparent 25%,
            transparent 60%,
            rgba(0, 0, 0, 0.62) 100%
          );
        }

        /* Center play button */

        .reel-showcase__play-big {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 2;
          display: grid;
          place-items: center;
          width: 72px;
          height: 72px;
          padding: 0;
          transform: translate(-50%, -50%);
          border: 1px solid rgba(255, 255, 255, 0.65);
          border-radius: 50%;
          background: rgba(197, 160, 89, 0.94);
          color: #ffffff;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
          cursor: pointer;
          transition:
            background-color 250ms ease,
            transform 250ms ease,
            box-shadow 250ms ease;
        }

        .reel-showcase__play-big:hover {
          background: var(--color-gold-dark, #a98b4d);
          transform: translate(-50%, -50%) scale(1.08);
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.3);
        }

        .reel-showcase__play-big svg {
          width: 28px;
          height: 28px;
          margin-inline-start: 4px;
        }

        /* Controls */

        .reel-showcase__controls {
          position: absolute;
          inset-inline-end: 0;
          bottom: 0;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 18px;
        }

        .reel-showcase__control {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          padding: 10px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          background: rgba(26, 26, 26, 0.58);
          color: #ffffff;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          cursor: pointer;
          transition:
            background-color 200ms ease,
            border-color 200ms ease,
            transform 200ms ease;
        }

        .reel-showcase__control:hover {
          background: rgba(197, 160, 89, 0.9);
          border-color: var(--color-gold, #c5a059);
          transform: translateY(-2px);
        }

        .reel-showcase__control svg {
          display: block;
          width: 20px;
          height: 20px;
        }

        /* Keyboard accessibility */

        .reel-showcase__play-big:focus-visible,
        .reel-showcase__control:focus-visible {
          outline: 2px solid var(--color-gold, #c5a059);
          outline-offset: 4px;
        }

        /* Fullscreen */

        .reel-showcase__frame:fullscreen {
          width: 100%;
          height: 100%;
          max-width: none;
          aspect-ratio: auto;
          border: none;
          border-radius: 0;
          background: #000000;
        }

        .reel-showcase__frame:fullscreen .reel-showcase__video {
          object-fit: contain;
        }

        /* Responsive */

        @media (max-width: 640px) {
          .reel-showcase {
            gap: 1.25rem;
          }

          .reel-showcase__frame {
            border-radius: var(--radius-xl, 20px);
          }

          .reel-showcase__controls {
            padding: 14px;
            gap: 0.55rem;
          }

          .reel-showcase__control {
            width: 40px;
            height: 40px;
          }

          .reel-showcase__play-big {
            width: 64px;
            height: 64px;
          }

          .reel-showcase__play-big svg {
            width: 26px;
            height: 26px;
          }

          .reel-showcase__description {
            font-size: 0.9rem;
          }
        }

        /* Reduced motion */

        @media (prefers-reduced-motion: reduce) {
          .reel-showcase__play-big,
          .reel-showcase__control {
            transition: none;
          }
        }
      `}</style>
    </>
  );
}
