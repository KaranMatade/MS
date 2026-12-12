import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

export function Flourish() {
  return <span className="flourish" aria-hidden="true"><Heart size={10} fill="currentColor" /></span>;
}

export function Reveal({ id, title, icon: Icon, children }) {
  const reduced = useReducedMotion();
  return (
    <motion.section id={id} aria-labelledby={title ? id + "-heading" : undefined}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.85, ease: [0.2, 0.65, 0.25, 1] }}>
      {Icon && <Icon size={26} strokeWidth={1.35} aria-hidden="true" />}
      {title && <><h2 id={id + "-heading"}>{title}</h2><Flourish /></>}
      {children}
    </motion.section>
  );
}
