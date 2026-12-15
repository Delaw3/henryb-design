"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { navigation, siteSettings } from "@/data/siteSettings";
import { ArrowUpRight, Close, Menu } from "@/components/ui/icons";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // The drawer remembers which route it was opened on, so navigating closes it
  // without an effect that writes state.
  const [drawerPath, setDrawerPath] = useState(null);
  const open = drawerPath === pathname;
  const setOpen = (next) => setDrawerPath(next ? pathname : null);
  const drawerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock scrolling, handle Escape, and move focus into the drawer.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector("a, button")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerPath(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled && !open;

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        transparent
          ? "bg-transparent text-ivory"
          : "border-b border-line/80 bg-ivory/92 text-ink backdrop-blur-md"
      }`}
    >
      <div className="shell flex h-[76px] items-center justify-between gap-6">
        <Link href="/" aria-label="HenryB Designs — home" className="shrink-0">
          <Image
            src={transparent ? "/images/logo-white.png" : "/images/logo.png"}
            alt="HenryB Designs"
            width={3792}
            height={1261}
            preload
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group relative text-[0.7rem] font-semibold uppercase tracking-[0.22em]"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-2 left-0 h-px w-full origin-left bg-current transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className={`btn hidden !px-6 !py-3 lg:inline-flex ${
              transparent ? "btn-light" : "btn-dark"
            }`}
          >
            Start a project
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="grid h-11 w-11 place-items-center border border-current/25 transition-colors hover:border-current/60 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

    </header>

    {typeof document !== "undefined" &&
      createPortal(
        <AnimatePresence>
          {open && (
          <motion.div
            id="mobile-navigation"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink text-ivory lg:hidden"
          >
            <div className="shell flex h-[76px] items-center justify-between">
              <Image
                src="/images/logo-white.png"
                alt="HenryB Designs"
                width={3792}
                height={1261}
                className="h-8 w-auto"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-11 w-11 place-items-center border border-ivory/25 transition-colors hover:border-ivory/70"
              >
                <Close className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="shell mt-6 flex-1 overflow-y-auto">
              <ul className="divide-y divide-ivory/10 border-y border-ivory/10">
                {navigation.map((item, index) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + index * 0.05, duration: 0.4 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between gap-4 py-5"
                    >
                      <span className="font-display text-4xl leading-none">{item.label}</span>
                      <span className="text-[0.6rem] tracking-[0.3em] text-ivory/40">
                        0{index + 1}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-10 space-y-3 pb-10 text-sm text-ivory/65">
                <p className="eyebrow-light">Studio</p>
                <p className="max-w-xs leading-relaxed">
                  {siteSettings.address.line1}, {siteSettings.address.line2},{" "}
                  {siteSettings.address.line3}
                </p>
                <p>
                  <a className="transition-colors hover:text-flame" href={siteSettings.contact.phones[0].href}>
                    {siteSettings.contact.phones[0].label}
                  </a>
                </p>
                <p>
                  <a className="transition-colors hover:text-flame" href={siteSettings.contact.emailHref}>
                    {siteSettings.contact.email}
                  </a>
                </p>
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="btn btn-light mt-6 w-full"
                >
                  Start a project
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </nav>
          </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
