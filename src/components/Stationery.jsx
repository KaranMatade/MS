import React, { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

function Sprig() {
  return (
    <svg viewBox="0 0 80 22" fill="currentColor">
      <path d="M1 12Q37 8 80 12Q37 10 1 12M72 11Q64 11 59 2Q70 4 72 11M66 11Q57 11 53 19Q63 18 66 11M54 10Q46 10 42 4Q51 4 54 10M47 11Q40 11 35 16Q44 16 47 11" />
      <circle cx="76" cy="5" r="1.6" /><circle cx="30" cy="7" r="1.3" />
    </svg>
  );
}

export function Flourish() {
  return <span className="flourish" aria-hidden="true">
    <Sprig /><Heart size={10} fill="currentColor" /><Sprig />
  </span>;
}

export function Reveal({ id, title, icon: Icon, children, as: Tag = "section" }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const seen = useInView(ref, { once: true });
  return (
    <Tag id={id} ref={ref} aria-labelledby={title ? id + "-heading" : undefined}
      className={seen || reduced ? "unfolded" : "folded"}>
      {Icon && <span className="crest"><Icon size={24} strokeWidth={1.35} aria-hidden="true" /></span>}
      {title && <><h2 key={title} id={id + "-heading"}>{title}</h2><Flourish /></>}
      {children}
    </Tag>
  );
}
