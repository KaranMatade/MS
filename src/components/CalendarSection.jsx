import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CalendarPlus, Download } from "lucide-react";
import confetti from "canvas-confetti";
import { DEC_2026, WEDDING_CONFIG as wedding } from "../data/weddingConfig";
import { buildGoogleCalendarUrl, downloadIcsFile } from "../utils/helpers";
import { Reveal } from "./Stationery";

const heart = "M150 266 C122 239 5 159 5 84 C5 5 101 -23 150 45 C199 -23 295 5 295 84 C295 159 178 239 150 266Z";

function paintFoil(ctx) {
  ctx.scale(2, 2);
  ctx.clip(new Path2D(heart));
  const foil = ctx.createRadialGradient(137, 117, 4, 142, 125, 160);
  foil.addColorStop(0, "#ede9ce");
  foil.addColorStop(0.42, "#b4b99a");
  foil.addColorStop(0.87, "#738364");
  foil.addColorStop(1, "#58674d");
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, 300, 270);
  for (let i = 0; i < 45000; i++) {
    const size = i % 61 ? 0.8 : 1.75;
    ctx.globalAlpha = Math.random() * (size > 1 ? 1 : 0.42);
    ctx.fillStyle = i % 3 ? "#fffbe9" : "#314b38";
    ctx.fillRect(300 * Math.random(), 270 * Math.random(), size, size);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-out";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 54;
  ctx.lineCap = "round";
}

function ScratchHeart({ revealed, onReveal }) {
  const canvas = useRef(null);
  const lastPoint = useRef(null);
  useLayoutEffect(() => {
    const ctx = canvas.current.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.save();
    paintFoil(ctx);
    return () => ctx.restore();
  }, []);

  function scratch(event) {
    const el = event.currentTarget;
    if (revealed || !event.isPrimary) return;
    if (event.type === "pointerdown") {
      el.setPointerCapture(event.pointerId);
      lastPoint.current = null;
    } else if (!el.hasPointerCapture(event.pointerId)) return;

    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 300 / rect.width;
    const y = (event.clientY - rect.top) * 270 / rect.height;
    const ctx = el.getContext("2d");
    if (!ctx) return onReveal();
    ctx.beginPath();
    ctx.moveTo(...(lastPoint.current || [x - 0.1, y]));
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPoint.current = [x, y];

    // Sample the inner rectangle to distinguish several scratch strokes from a tap.
    const pixels = ctx.getImageData(110, 122, 380, 194).data;
    let erased = 0;
    for (let i = 3; i < pixels.length; i += 4 * 43) {
      if (pixels[i] === 0) erased++;
    }
    if (erased > pixels.length / (4 * 43) * 0.5) onReveal();
  }

  return (
    <div className={"heart" + (revealed ? " revealed" : "")}>
      <svg viewBox="0 0 300 270" aria-hidden="true">
        <path d={heart} fill="#fffdf7" stroke="#ae945d" />
      </svg>
      <time dateTime={wedding.eventDateISO.slice(0, 10)} aria-hidden={!revealed}>
        <span>Sunday</span>
        <strong>27 December</strong>
        <span>2026</span>
      </time>
      <canvas id="scratch-heart" width="600" height="540" aria-hidden="true" ref={canvas}
        onPointerDown={scratch} onPointerMove={scratch} />
    </div>
  );
}

function Calendar() {
  const { firstWeekday, totalDays, weddingDay } = DEC_2026;
  return (
    <div id="calendar-options">
      <h3>December 2026</h3>
      <div className="days">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <b key={i}>{d}</b>)}
        {Array.from({ length: totalDays }, (_, i) =>
          <span key={i} className={i + 1 === weddingDay ? "wedding-day" : ""}
            style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}>{i + 1}</span>)}
      </div>
      <a className="action" href={buildGoogleCalendarUrl(wedding)} target="_blank" rel="noreferrer">
        <CalendarPlus size={16} /> Google Calendar
      </a>
      <button className="quiet" onClick={() => downloadIcsFile(wedding)}>
        <Download size={15} /> Download .ics
      </button>
    </div>
  );
}

const target = Date.parse(wedding.eventDateISO);
function Countdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60];
  return (
    <Reveal id="countdown" title={seconds ? "Counting Down to Forever" : "Our Nikah"}>
      {seconds ? <div role="timer">
        {["Days", "Hours", "Minutes", "Seconds"].map((label, i) =>
          <div key={label}><strong key={values[i]}>{String(values[i]).padStart(2, "0")}</strong>{label}</div>)}
      </div> : <p>{now < target + 86400000 ? "Today is our wedding day!" : wedding.dateLabel}</p>}
    </Reveal>
  );
}

export default function CalendarSection() {
  const [revealed, setRevealed] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const dateArea = useRef(null);
  function reveal() {
    if (revealed) return;
    setRevealed(true);
    const bounds = dateArea.current.getBoundingClientRect();
    confetti({
      particleCount: 115, spread: 135, startVelocity: 32, ticks: 190,
      origin: { x: 0.5, y: (bounds.y + bounds.height / 2) / innerHeight },
      colors: ["#506a4a", "#ccb06c", "#e0cfc2", "#859775"],
      disableForReducedMotion: true
    });
  }

  return (
    <>
      <Reveal id="save-the-date" title={revealed ? "Our Forever Begins" : "Scratch to Reveal"}>
        <div ref={dateArea}><ScratchHeart revealed={revealed} onReveal={reveal} /></div>
        <span className="sr-only" role="status">{revealed && wedding.dateLabel}</span>
        <button className="action" id={revealed ? "save-date" : "reveal-date"}
          aria-expanded={revealed ? calendar : undefined}
          onClick={revealed ? () => setCalendar(!calendar) : reveal}>
          <CalendarPlus size={16} />{revealed ? (calendar ? "Hide calendar" : "Save the date") : "Reveal the date"}
        </button>
        {calendar && <Calendar />}
      </Reveal>
      <Reveal id="wedding-roses">
        <img src="./assets/rose-rings.webp" loading="lazy" width="1536" height="1024"
          alt="Gold wedding bands and a bouquet of ivory and blush roses in candlelight" />
      </Reveal>
      <Countdown />
    </>
  );
}
