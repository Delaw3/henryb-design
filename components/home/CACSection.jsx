"use client";

import { useState } from "react";
import { siteSettings } from "@/data/siteSettings";
import CertificateModal from "@/components/shared/CertificateModal";
import ProjectMedia from "@/components/shared/ProjectMedia";
import { ArrowUpRight, Seal } from "@/components/ui/icons";

export default function CACSection() {
  const [open, setOpen] = useState(false);
  const certificate = siteSettings.media.cacCertificate;

  return (
    <section aria-labelledby="cac-title" className="border-y border-line bg-sand/45 py-16 sm:py-20">
      <div className="shell grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <Seal className="h-4 w-4 text-ember" />
            Registered &amp; verified
          </p>
          <h2 id="cac-title" className="display-md mt-4">
            Corporate Affairs Commission
          </h2>
          <p className="prose-editorial mt-4 max-w-xl">
            HenryB Designs Ltd is a duly registered company with the Corporate Affairs Commission
            (CAC), Nigeria. Our registration confirms our legitimacy and commitment to professional
            business practices.
          </p>
          <button type="button" onClick={() => setOpen(true)} className="btn btn-outline-dark mt-8">
            View CAC certificate
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the CAC certificate"
          className="group block w-full overflow-hidden border border-line bg-paper text-left"
        >
          <div>
            <ProjectMedia
              src={certificate}
              alt="Preview of the CAC certificate issued to HenryB Designs Ltd"
              ratio="aspect-[4/3]"
              sizes="(max-width: 1024px) 100vw, 40vw"
              objectPosition="top"
              imageClassName="transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
            <span className="text-[0.62rem] uppercase tracking-[0.28em] text-stone">
              Certificate of incorporation
            </span>
            <span className="text-[0.62rem] uppercase tracking-[0.28em] text-ember">View</span>
          </div>
        </button>
      </div>

      <CertificateModal open={open} onClose={() => setOpen(false)} src={certificate} />
    </section>
  );
}
