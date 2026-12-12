import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { WEDDING_CONFIG } from "../data/weddingConfig";
import "../styles/opening.css";

const DRAW_DELAY = 1850;
const DRAW_TIME = 2450;

// Paint the pleats once. The curtain draw compresses them along curved
// horizontal sections as each tieback pulls toward the edge of the stage.
function makeSilk(width, height) {
  const silk = document.createElement("canvas");
  silk.width = width;
  silk.height = height;
  const ctx = silk.getContext("2d");
  const folds = [0, .18, .285, .455, .535, .73, .865, 1];
  const shades = ["#967159", "#c9a78b", "#f6dcc0", "#ffeeda", "#f4d9ba", "#d6b89e", "#a8826a", "#967159"];
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  for (let i = 0; i < folds.length - 1; i++) {
    const spread = folds[i + 1] - folds[i];
    shades.forEach((shade, j) => {
      gradient.addColorStop(folds[i] + spread * j / (shades.length - 1), shade);
    });
  }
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
    const height = surface.height = Math.min(1800, Math.round(surface.clientHeight * devicePixelRatio));
    const width = Math.ceil(Math.min(2400, surface.clientWidth * devicePixelRatio) / 2);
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
      const t = Math.max(0, (time - start) / DRAW_TIME);
      ctx.clearRect(0, 0, width * 2, height);
      // The tops hang from a track, the middle parts first and the hem trails.
      function edge(y) {
        const dy = y / height - .54;
        const delay = dy < 0 ? 1.32 * dy * dy : 1.04 * dy * dy;
        const s = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
        return width + .5 - (width + 6 * bead) * s * s * (3 - 2 * s);
      }
      for (let side = 0; side < 2; side++) {
        ctx.save();
        if (side) {
          ctx.translate(width * 2, 0);
          ctx.scale(-1, 1);
        }
        ctx.beginPath();
        for (let y = 0; y < height; y += 2) {
          const x = edge(y);
          if (x > 0) ctx.drawImage(silk, 0, y, width, 2, 0, y, x, 2);
          ctx.lineTo(x - bead, y);
        }
        ctx.lineTo(edge(height) - bead, height);
        ctx.lineWidth = bead * 2.3;
        ctx.strokeStyle = "#86654d";
        ctx.stroke();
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

function GateLeaf({ side }) {
  return (
    <span className={`opening-leaf opening-leaf--${side}`} aria-hidden="true">
      <span className="opening-leaf-paper" />
      <span className="opening-seal">
        <img src="./assets/opening-seal.webp" alt="" fetchpriority="high" />
      </span>
    </span>
  );
}

export default function InvitationOpening({ guestName, reducedMotion, onStart, onOpened, initiallyOpen }) {
  const [phase, setPhase] = useState(initiallyOpen ? "open" : "closed");
  const title = useRef(null);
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

  return (
    <section className={`opening opening--${phase}`} aria-label="Wedding invitation">
      <div className="opening-scene" aria-hidden={phase !== "open"}>
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet="./assets/opening-garden-wide.webp" />
          <img className="opening-garden" src="./assets/opening-garden.webp" alt="" />
        </picture>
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
            <GateLeaf side="left" />
            <GateLeaf side="right" />
            <span className="opening-prompt">Tap to open</span>
          </button>
          <button className="opening-skip" type="button" onClick={() => start(true)}>Skip intro</button>
        </div>
      )}
    </section>
  );
}
