"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Close } from "@/components/ui/icons";

/**
 * Accessible certificate dialog: labelled, Escape to close, backdrop click,
 * scroll lock, focus moved to the close button and restored on exit.
 */
export default function CertificateModal({ open, onClose, src }) {
  const closeRef = useRef(null);
  const previouslyFocused = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;

    previouslyFocused.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      // The dialog exposes a single control, so keep focus on it.
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/92 p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-title"
            className="relative w-full max-w-4xl border border-ivory/15 bg-ink p-3 sm:p-4"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-1 pb-3">
              <p id="certificate-title" className="text-[0.62rem] uppercase tracking-[0.3em] text-ivory/60">
                CAC certificate — HenryB Designs Ltd
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close certificate"
                className="grid h-10 w-10 place-items-center border border-ivory/20 text-ivory transition-colors hover:border-ivory/70"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>

            <div className="relative h-[70vh] w-full sm:h-[75vh]">
              <Image
                src={src}
                alt="Corporate Affairs Commission certificate issued to HenryB Designs Ltd"
                fill
                sizes="(max-width: 768px) 100vw, 900px"
                className="object-contain"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
