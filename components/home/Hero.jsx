"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import siteSettings from "@/data/siteSettings";
import { ArrowRight, ChevronLeft, ChevronRight } from "@/components/ui/icons";

const AUTOPLAY_MS = 7000;
const slides = siteSettings.heroSlides;

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  const goTo = useCallback((next) => {
    setIndex((next + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = window.setTimeout(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, goTo]);

  const active = slides[index];

  return (
    <section
      id="top"
      aria-label="HenryB Designs introduction"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="absolute inset-0" aria-live="off">
        {slides.map((slide, slideIndex) => {
          const isActive = slideIndex === index;
          return (
            <div
              key={slide.src}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src={slide.src}
                alt={isActive ? slide.alt : ""}
                fill
                preload={slideIndex === 0}
                loading={slideIndex === 0 ? undefined : "lazy"}
                sizes="100vw"
                quality={82}
                className={`object-cover object-center ${
                  isActive && !reduceMotion ? "animate-kenburns" : ""
                }`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/25 to-ink/90" />
      </div>

      <div className="shell relative z-10 pb-24 pt-32 sm:pb-10">
        <div className="max-w-3xl">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-12 bg-flame" />
            <p className="eyebrow-light">Interior architecture · Est. 2016 · Awka, Nigeria</p>
          </div>

          <h1 className="display-xl mt-7 text-ivory">
            Interiors shaped
            <br />
            <em className="italic text-flame">by light</em> and material.
          </h1>

          <p className="mt-7 max-w-xl text-[0.98rem] leading-[1.8] text-ivory/70">
            HenryB Designs is an interior architecture and home-finishing studio creating refined
            residential, boutique and workplace interiors across Nigeria — from the first sketch to
            the final detail.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn btn-light">
              Explore the portfolio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className="btn btn-outline-light">
              Start a project
            </Link>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-ivory/15 pt-6 sm:mt-20 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl leading-none">0{index + 1}</span>
            <span className="text-[0.62rem] tracking-[0.3em] text-ivory/40">
              / 0{slides.length}
            </span>
            <span className="ml-2 hidden text-[0.68rem] uppercase tracking-[0.28em] text-ivory/60 sm:inline">
              {active.caption} — {active.discipline}
            </span>
          </div>

          <div className="flex items-center justify-between gap-6 sm:justify-end">
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {slides.map((slide, slideIndex) => (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  aria-selected={slideIndex === index}
                  aria-label={`Show slide ${slideIndex + 1}: ${slide.caption}`}
                  onClick={() => goTo(slideIndex)}
                  className={`h-px w-9 transition-colors duration-300 ${
                    slideIndex === index ? "bg-ivory" : "bg-ivory/25 hover:bg-ivory/60"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous slide"
                className="grid h-11 w-11 place-items-center border border-ivory/20 transition-colors hover:border-ivory/70"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next slide"
                className="grid h-11 w-11 place-items-center border border-ivory/20 transition-colors hover:border-ivory/70"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[0.62rem] uppercase tracking-[0.28em] text-ivory/35 sm:hidden">
          {active.caption} — {active.discipline}
        </p>
      </div>
    </section>
  );
}
