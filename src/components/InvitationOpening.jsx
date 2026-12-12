import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { WEDDING_CONFIG } from "../data/weddingConfig";
import "../styles/opening.css";

const DRAW_DELAY = 2060;
const DRAW_TIME = 2450;

// Paint the pleats once. The curtain draw compresses them along curved
// horizontal sections as each tieback pulls toward the edge of the stage.
function makeSilk(width, height) {
  const silk = document.createElement("canvas");
  silk.width = width;
  silk.height = height;
  const ctx = silk.getContext("2d");
  const folds = [0, .18, .285, .455, .535, .73, .865, 1];
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  for (let i = 0; i < folds.length - 1; i++) {
    const spread = folds[i + 1] - folds[i];
    // Shade the rolled silk from its surface normal, with a small satin highlight.
    for (let j = 0; j < 56; j++) {
      const u = j / 56;
      const angle = Math.PI * (2 * u - .07 * Math.sin(i));
      const slope = Math.atan(.84 * Math.sin(angle) + .2 * Math.sin(2 * angle));
      const light = Math.cos(slope - .33);
      const sheen = .09 * Math.pow(light, 19);
      const shade = .46 + .42 * light - .095 * Math.cos(angle) + sheen;
      gradient.addColorStop(folds[i] + spread * u, `rgb(${266*shade},${260*shade-19},${253*shade-34})`);
    }
  }
  gradient.addColorStop(1, "#856043");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  const light = ctx.createLinearGradient(0, 0, 0, height);
  light.addColorStop(0, "#542b1f66");
  light.addColorStop(.36, "#fff7e432");
  light.addColorStop(.64, "#7d583217");
  light.addColorStop(.85, "#fff6ea1a");
  light.addColorStop(1, "#6e492538");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  return silk;
}

function SilkCurtain() {
  const canvas = useRef(null);
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    const height = surface.height = Math.min(1440, Math.round(surface.clientHeight * devicePixelRatio));
    const width = Math.ceil(Math.min(1920, surface.clientWidth * devicePixelRatio) / 2);
    surface.width = width * 2;
    const silk = makeSilk(width, height);
    const bead = Math.max(3, Math.min(width * .017, height * .006));
    const rim = ctx.createRadialGradient(-.28 * bead, -.4 * bead, 0, 0, 0, bead);
    rim.addColorStop(0, "#fffbed");
    rim.addColorStop(.42, "#f6e3c8");
    rim.addColorStop(.82, "#ad815c");
    rim.addColorStop(1, "#6e4b34");
    const start = performance.now() + DRAW_DELAY;
    let request;
    function draw(time) {
      const t = Math.max(0, Math.min(1, (time - start) / DRAW_TIME));
      const tension = Math.sin(t * Math.PI);
      ctx.clearRect(0, 0, width * 2, height);
      // The tops hang from a track, the middle parts first and the hem trails.
      function edge(y) {
        const dy = y / height - .54;
        const delay = dy < 0 ? 1.32 * dy * dy : 1.04 * dy * dy;
        const s = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
        const sway = .033 * tension * Math.sin(9 * dy + 5 * t) * s;
        return width + .5 - (width + 6 * bead) * (s * s * (3 - 2 * s) + sway);
      }
      for (let side = 0; side < 2; side++) {
        ctx.save();
        if (side) {
          ctx.translate(width * 2, 0);
          ctx.scale(-1, 1);
        }
        const trim = new Path2D();
        for (let y = 0; y < height; y += 2) {
          const x = edge(y);
          if (x > 0) {
            // Keep the pleats fluid while the tieback draws the center tight.
            const stretch = width * (.06 + .052 * Math.sin(y / height * 8 - t * 5)) * (1 + tension);
            ctx.drawImage(silk, 0, y, width, 2, -stretch, y, x + stretch, 2);
          }
          trim.lineTo(x - bead, y);
        }
        trim.lineTo(edge(height) - bead, height);
        if (tension > .01) {
          const cloth = new Path2D(trim);
          cloth.lineTo(0, height);
          cloth.lineTo(0, 0);
          const shade = ctx.createLinearGradient(0, 0, 0, height);
          shade.addColorStop(.08, "#fff0d637");
          shade.addColorStop(.53, "#572d167e");
          shade.addColorStop(.79, "#fff9e743");
          shade.addColorStop(1, "#63321e28");
          ctx.globalAlpha = tension;
          ctx.fillStyle = shade;
          ctx.fill(cloth);
          ctx.globalAlpha = 1;
        }
        ctx.save();
        ctx.translate(-3.5 * bead, 0);
        ctx.lineWidth = bead * 1.4;
        ctx.strokeStyle = "#c28f55";
        ctx.stroke(trim);
        ctx.lineWidth = bead * .75;
        ctx.strokeStyle = "#fff5c9";
        ctx.stroke(trim);
        ctx.restore();
        ctx.lineWidth = bead * 2.3;
        ctx.strokeStyle = "#86654d";
        ctx.stroke(trim);
        for (let y = 0; y < height;) {
          const x = edge(y);
          if (x > 0) {
            ctx.save();
            ctx.translate(x - bead, y);
            ctx.beginPath();
            ctx.arc(0, 0, bead, 0, 2 * Math.PI);
            ctx.fillStyle = rim;
            ctx.fill();
            ctx.restore();
          }
          const slope = (edge(y + 1) - x);
          y += 2.12 * bead / Math.hypot(1, slope);
        }
        ctx.restore();
      }
      if (time > 0 && t < 1) request = requestAnimationFrame(draw);
    }
    draw(0);
    const timer = setTimeout(() => { request = requestAnimationFrame(draw); }, DRAW_DELAY);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(request);
    };
  }, []);
  return <canvas ref={canvas} className="opening-silk" aria-hidden="true" />;
}

function Corner({ bottom }) {
  return (
    <svg className={`opening-corner${bottom ? " opening-corner--bottom" : ""}`} viewBox="0 0 112 112" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M7 103V44a9 9 0 0 0 8-8c14 0 21-7 21-21a9 9 0 0 0 8-8h59" />
      <path d="M13 92V49Q42 43 49 13H92M17 62Q58 61 62 17" />
      <path fill="currentColor" stroke="none" d="M6 6q20 4 18 18Q10 26 6 6ZM9 32Q8 19 21 28L9 32ZM32 9Q19 8 28 21L32 9ZM43 43q5-17 14-15-2 12-14 15-3 12-15 14-2-9 15-14ZM56 56q2-14 15-17-4 13-15 17-4 11-17 15 3-13 17-15Z" />
      <circle cx="62" cy="62" r="2.8" fill="currentColor" />
      <circle cx="74" cy="74" r="1.6" fill="currentColor" />
    </svg>
  );
}

function GateLeaf({ side }) {
  return (
    <span className={`opening-leaf opening-leaf--${side}`} aria-hidden="true">
      <span className="opening-leaf-paper">
        <span className="opening-foil">
          <Corner />
          <Corner bottom />
        </span>
      </span>
      <span className="opening-edge" />
    </span>
  );
}

function Seal({ reducedMotion, moving }) {
  const face = useRef(null);
  useEffect(() => {
    if (reducedMotion || moving) return;
    const medallion = face.current;
    function tilt(event) {
      const x = event ? event.clientX / innerWidth - .5 : 0;
      const y = event ? event.clientY / innerHeight - .5 : 0;
      medallion.style.transform = `rotateX(${-18*y}deg) rotateY(${24*x}deg)`;
      medallion.style.setProperty("--beam", `${50+x*85}% ${50+y*85}%`);
    }
    const reset = () => tilt(null);
    window.addEventListener("pointermove", tilt, { passive:true });
    window.addEventListener("pointerdown", tilt, { passive:true });
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", tilt);
      window.removeEventListener("pointerdown", tilt);
      document.removeEventListener("pointerleave", reset);
    };
  }, [reducedMotion, moving]);

  return (
    <span className="opening-seal" aria-hidden="true">
      <span className="opening-medallion" ref={face}>
        <img src="./assets/opening-seal.webp" alt="" fetchpriority="high" />
        <span className="opening-flash" />
      </span>
    </span>
  );
}

function GoldDust() {
  return (
    <span className="opening-dust" aria-hidden="true">
      {Array.from({ length: 30 }, (_, n) => (
        <i key={n} style={{
          left: (37 * n + 9) % 99 + "%", top: (19 * n * n + 43 * n + 23) % 109 + "%",
          animationDelay: -(n * 2.71 % 9) + "s", animationDuration: 5 + n % 6 + "s"
        }} />
      ))}
    </span>
  );
}

function GardenDetails() {
  return (
    <div className="opening-breeze" aria-hidden="true">
      <div className="opening-water">
        <i /><i /><i /><i />
      </div>
      {[4, 87, 19, 96, 11, 78, 27, 92, 8, 83, 67, 14].map((x, i) => (
        <span key={x} style={{
          left: x + "%", "--drift": (x > 50 ? 1 : -1) * (5 + i % 7) + "vw",
          "--drop": 8 + i % 5 + "s", "--lag": -(i * 2.79 % 10) + "s",
          "--depth": (i % 4 - 2) * 120 + "px"
        }}><i /></span>
      ))}
    </div>
  );
}

export default function InvitationOpening({ guestName, reducedMotion, onStart, onOpened, initiallyOpen }) {
  const [phase, setPhase] = useState(initiallyOpen ? "open" : "closed");
  const title = useRef(null);
  const scene = useRef(null);
  const launched = useRef(false);
  const animating = phase === "moving";

  function finish() {
    setPhase("open");
    onOpened();
  }

  function start(skip) {
    if (!launched.current) {
      launched.current = true;
      onStart(skip);
    }
    if (skip || reducedMotion) finish();
    else setPhase("moving");
  }

  useEffect(() => {
    if (phase === "open" && launched.current) title.current?.focus({ preventScroll: true });
    if (!animating) return;
    const timer = setTimeout(finish, reducedMotion ? 0 : DRAW_DELAY + DRAW_TIME + 1000);
    return () => clearTimeout(timer);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle("opening-asleep", !entry.isIntersecting);
    });
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section className={`opening opening--${phase}`} aria-label="Wedding invitation">
      <div ref={scene} className="opening-scene" aria-hidden={phase !== "open"}>
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet="./assets/opening-garden-wide.webp" />
          <img className="opening-garden" src="./assets/opening-garden.webp" alt="" />
        </picture>
        {!reducedMotion && phase !== "closed" && <GardenDetails />}
        <div className="opening-letter">
          <span className="opening-kicker">Dawat-e-Nikah</span>
          <span className="opening-divider" aria-hidden="true">♥</span>
          <h1 ref={title} tabIndex={-1}>
            <span>{WEDDING_CONFIG.groomName}</span>
            <i>&amp;</i>
            <span>{WEDDING_CONFIG.brideName}</span>
          </h1>
          <span className="opening-wish">With the blessings of our families</span>
        </div>
        <a className="opening-down" href="#invitation" tabIndex={phase === "open" ? 0 : -1} aria-label="Scroll to invitation">
          <ChevronDown size={23} />
        </a>
      </div>
      {phase !== "open" && (
        <div className="opening-cover" role="dialog" aria-modal="true" aria-label="Open wedding invitation">
          {animating && <SilkCurtain />}
          <button className="opening-doors" type="button" aria-label={guestName ? `Open invitation for ${guestName}` : "Tap to open"} disabled={animating} onClick={() => start(false)}>
            <span className="opening-illumination" aria-hidden="true" />
            <GateLeaf side="left" />
            <GateLeaf side="right" />
            {!reducedMotion && <GoldDust />}
            <Seal reducedMotion={reducedMotion} moving={animating} />
            <span className="opening-prompt">Tap to open</span>
          </button>
          <button className="opening-skip" type="button" onClick={() => start(true)}>Skip intro</button>
        </div>
      )}
    </section>
  );
}
