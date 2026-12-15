"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Quiet entrance rise used across the marketing sections.
 *
 * Content is never fully hidden: the starting opacity stays at 60%, so text
 * and photography remain legible even if the observer never fires (no-JS,
 * print, screenshot tooling). Motion is disabled for reduced-motion users.
 */
export default function Reveal({ children, delay = 0, y = 20, className = "", as = "div" }) {
  const reduceMotion = useReducedMotion();
  const Tag = as;
  const MotionTag = motion[as] ?? motion.div;

  if (reduceMotion) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0.6, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}
