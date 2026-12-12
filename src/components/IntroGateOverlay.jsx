import React, { Suspense, lazy, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { WEDDING_CONFIG } from "../data/weddingConfig";

const IntroEnvelopeStage = lazy(() => import("../scenes/IntroEnvelopeStage"));

export default function IntroGateOverlay({
  guestName,
  isMobile,
  reducedMotion,
  onUnsealed
}) {
  const [isOpening, setIsOpening] = useState(false);
  const [introTextReady, setIntroTextReady] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setIntroTextReady(true);
      return;
    }
    const timer = setTimeout(() => setIntroTextReady(true), 450);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  const handleTriggerOpen = (skipAnim = false) => {
    if (isOpening) return;
    if (skipAnim || reducedMotion) {
      onUnsealed(true);
      return;
    }
    setIsOpening(true);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        handleTriggerOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <motion.div
      className="cinematic-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-couple-title"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
    >
      {/* 3D Three.js / R3F Palace + Pendulum Lanterns + Envelope Opening Canvas */}
      {!reducedMotion ? (
        <Suspense
          fallback={
            <div
              className="gate-fallback-bg"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse at 50% 40%, rgba(132, 24, 44, 0.35), rgba(29, 5, 10, 0.92)), url("./assets/palace-sky.jpg")'
              }}
            />
          }
        >
          <IntroEnvelopeStage
            isOpening={isOpening}
            isMobile={isMobile}
            onFinishOpen={() => onUnsealed(false)}
          />
        </Suspense>
      ) : (
        <div
          className="gate-fallback-bg"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(29, 5, 10, 0.55) 0%, rgba(29, 5, 10, 0.88) 100%), url("./assets/lantern-arch-bg.jpg")'
          }}
        />
      )}

      {/* Subtle top-right Skip Intro so info is never blocked */}
      <button
        type="button"
        className="gate-skip-btn"
        onClick={() => handleTriggerOpen(true)}
        aria-label="Skip 3D intro and view invitation"
      >
        Skip Intro &rarr;
      </button>

      {/* Protective radial vignette & Typography Overlay */}
      <motion.div
        className={`gate-hud ${isOpening ? "is-opening" : ""}`}
        initial={{ opacity: 0, y: 16 }}
        animate={{
          opacity: isOpening ? 0 : introTextReady ? 1 : 0,
          y: isOpening ? -24 : 0
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="gate-hud-top">
          <span className="gate-pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            <span>Dawat-e-Nikah</span>
          </span>

          <p className="gate-bismillah" lang="ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          <div className="gate-guest-chip" id="gate-guest-greeting">
            {guestName
              ? `Assalamu Alaikum, ${guestName}`
              : "Assalamu Alaikum, Dear Guest"}
          </div>

          <h1 id="gate-couple-title" className="gate-names">
            {WEDDING_CONFIG.groomName}{" "}
            <span className="gate-amp">&amp;</span>{" "}
            {WEDDING_CONFIG.brideName}
          </h1>

          <p className="gate-date">{WEDDING_CONFIG.dateLabel}</p>
        </div>

        <div className="gate-hud-bottom">
          <motion.button
            type="button"
            id="unseal-btn"
            className="gate-open-cta"
            onClick={() => handleTriggerOpen(false)}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <span>Tap to Open Invitation</span>
            <ArrowRight size={17} aria-hidden="true" />
          </motion.button>
          <p className="gate-hint">
            Tap to break the wax seal &amp; unseal the 3D Patrika
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
