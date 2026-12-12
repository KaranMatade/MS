import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { Calendar, HeartHandshake } from "lucide-react";
import { WEDDING_CONFIG } from "../data/weddingConfig";

gsap.registerPlugin(ScrollTrigger);

export default function CoupleRevealSection({
  guestName,
  isUnsealed,
  isMobile,
  reducedMotion
}) {
  const sectionRef = useRef(null);
  const doorLeftRef = useRef(null);
  const doorRightRef = useRef(null);
  const portraitRef = useRef(null);
  const namesRef = useRef(null);
  const petalCanvasRef = useRef(null);

  // Scene 3: Architectural Golden Doors swing open + Portrait & Names emerge
  useEffect(() => {
    if (!isUnsealed || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        [doorLeftRef.current, doorRightRef.current],
        { rotateY: 0, opacity: 0.96 },
        {
          rotateY: (i) => (i === 0 ? -108 : 108),
          opacity: 0,
          duration: 1.35,
          ease: "power3.inOut",
          clearProps: "transform"
        },
        0.05
      );

      tl.fromTo(
        namesRef.current,
        { opacity: 0, y: 26, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: "power3.out" },
        0.35
      );

      tl.fromTo(
        portraitRef.current,
        { opacity: 0, y: 34, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: "power3.out" },
        0.48
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [isUnsealed, reducedMotion]);

  // Lightweight 60fps Red Rose Petals & Gold Dust falling naturally over Couple Reveal
  useEffect(() => {
    const canvas = petalCanvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    let animId = 0;

    const moteCount = isMobile ? 16 : 30;
    const petalCount = isMobile ? 8 : 15;

    const resize = () => {
      const el = sectionRef.current;
      if (!el) return;
      canvas.width = el.clientWidth;
      canvas.height = el.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.9 + 0.8,
      vy: -(Math.random() * 0.3 + 0.08),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: Math.random() * 0.42 + 0.16
    }));

    const petals = Array.from({ length: petalCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 5 + 4.5,
      vy: Math.random() * 0.6 + 0.35,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.02,
      alpha: Math.random() * 0.25 + 0.18
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx;
        if (m.y < -12) {
          m.y = canvas.height + 12;
          m.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(196, 148, 62, ${m.alpha})`;
        ctx.fill();
      }

      for (const p of petals) {
        p.phase += 0.025;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * 0.55;
        p.rot += p.vRot;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.75, p.size * 0.65, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.65, -p.size * 0.85, -p.size * 0.4, 0, -p.size);
        ctx.fillStyle = `rgba(132, 24, 44, ${p.alpha})`;
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isMobile, reducedMotion]);

  return (
    <header className="hero-section" id="hero" ref={sectionRef}>
      <canvas ref={petalCanvasRef} className="hero-petal-canvas" aria-hidden="true" />

      {/* 3D Architectural Golden Lattice Doors (swing open on unseal) */}
      {!reducedMotion && (
        <div className="hero-doors-stage" aria-hidden="true">
          <div ref={doorLeftRef} className="hero-door hero-door--left" />
          <div ref={doorRightRef} className="hero-door hero-door--right" />
        </div>
      )}

      {/* Delicate SVG Mihrab Architectural Arch Framing */}
      <div className="hero-mihrab-frame" aria-hidden="true">
        <svg viewBox="0 0 800 1050" preserveAspectRatio="none" fill="none">
          <path d="M40 1030 L40 240 C40 135, 195 110, 400 22 C605 110, 760 135, 760 240 L760 1030" stroke="currentColor" strokeWidth="1.5" />
          <path d="M54 1030 L54 248 C54 150, 204 126, 400 40 C596 126, 746 150, 746 248 L746 1030" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 5" />
        </svg>
      </div>

      {/* Transparent PNG Floral Corners */}
      <img src="./assets/floral-corner.png" alt="" className="floral-corner floral-corner--left" aria-hidden="true" />
      <img src="./assets/floral-corner.png" alt="" className="floral-corner floral-corner--right" aria-hidden="true" />

      {/* Hanging Swaying Brass Lantern SVG Accents */}
      <svg className="hero-lantern hero-lantern--left" viewBox="0 0 48 106" fill="none" aria-hidden="true">
        <line x1="24" y1="0" x2="24" y2="28" stroke="#C4943E" strokeWidth="1.3" />
        <path d="M16 40 C16 33, 32 33, 32 40 L35 46 L13 46 Z" fill="#C4943E" fillOpacity="0.22" stroke="#8E6723" strokeWidth="1.3" />
        <path d="M13 46 L35 46 L32 82 L16 82 Z" fill="#FAF6EE" fillOpacity="0.7" stroke="#8E6723" strokeWidth="1.3" />
        <ellipse className="lantern-flame" cx="24" cy="64" rx="4" ry="7" fill="#DFBE76" />
        <path d="M16 82 L32 82 L24 94 Z" fill="#C4943E" fillOpacity="0.28" stroke="#8E6723" strokeWidth="1.2" />
      </svg>

      <svg className="hero-lantern hero-lantern--right" viewBox="0 0 48 106" fill="none" aria-hidden="true">
        <line x1="24" y1="0" x2="24" y2="28" stroke="#C4943E" strokeWidth="1.3" />
        <path d="M16 40 C16 33, 32 33, 32 40 L35 46 L13 46 Z" fill="#C4943E" fillOpacity="0.22" stroke="#8E6723" strokeWidth="1.3" />
        <path d="M13 46 L35 46 L32 82 L16 82 Z" fill="#FAF6EE" fillOpacity="0.7" stroke="#8E6723" strokeWidth="1.3" />
        <ellipse className="lantern-flame" cx="24" cy="64" rx="4" ry="7" fill="#DFBE76" />
        <path d="M16 82 L32 82 L24 94 Z" fill="#C4943E" fillOpacity="0.28" stroke="#8E6723" strokeWidth="1.2" />
      </svg>

      <div className="hero-inner">
        {guestName && (
          <div className="hero-guest-greeting" id="hero-guest-greeting">
            Warm Welcome, {guestName}
          </div>
        )}

        <div className="hero-hilal" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="currentColor">
            <path d="M17.5 4.2a11.8 11.8 0 1 0 9.8 18.3A9.6 9.6 0 0 1 17.5 4.2z" />
            <polygon points="22.8,7.2 24.1,10.2 27.3,10.5 24.8,12.6 25.6,15.8 22.8,14 20,15.8 20.8,12.6 18.3,10.5 21.5,10.2" />
          </svg>
        </div>

        <p className="bismillah-arabic" lang="ar" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="bismillah-latin">Bismillahir Rahmanir Rahim</p>

        <div className="dawat-badge">Dawat-e-Nikah</div>

        <p className="invite-lead">You are cordially invited to attend the wedding of</p>

        <h2 className="couple-names" ref={namesRef}>
          <span className="name-line">{WEDDING_CONFIG.groomName}</span>
          <span className="and-ornament">And</span>
          <span className="name-line">{WEDDING_CONFIG.brideName}</span>
        </h2>

        <figure className="couple-art-frame" ref={portraitRef}>
          <img
            src="./assets/couple-mihrab.png"
            alt="Illustrated portrait of bride Shahnaz Shaikh and groom Miraj Sharif beneath a golden Mughal Mihrab arch with crimson roses"
            width="768"
            height="1024"
          />
        </figure>

        <p className="hero-blessing-sub">
          &ldquo;Your Presence And Blessings Will Make This Occasion Even More Special&rdquo;
        </p>

        <div className="hero-quick-strip">
          <span>{WEDDING_CONFIG.dateLabel}</span>
          <span className="dot" aria-hidden="true">&#10022;</span>
          <span>{WEDDING_CONFIG.venueAddress}</span>
        </div>

        <div className="hero-actions">
          <motion.a
            href="#rsvp"
            className="btn btn-primary btn-3d"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ y: 1, scale: 0.98 }}
          >
            <HeartHandshake size={16} aria-hidden="true" />
            <span>Send Blessings &amp; RSVP</span>
          </motion.a>
          <motion.a
            href="#save-the-date"
            className="btn btn-outline btn-3d"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ y: 1, scale: 0.98 }}
          >
            <Calendar size={16} aria-hidden="true" />
            <span>Save the Date</span>
          </motion.a>
        </div>
      </div>
    </header>
  );
}
