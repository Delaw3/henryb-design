"use client";

import ProjectMedia from "@/components/shared/ProjectMedia";
import { ArrowUpRight } from "@/components/ui/icons";

/**
 * A single gallery entry. Rendered as a button because activating it opens
 * the lightbox rather than navigating to a detail page (Phase 2 may add one).
 */
export default function ProjectCard({ project, categoryLabel, tall, onOpen }) {
  const number = String(project.position + 1).padStart(3, "0");

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${project.title} — ${categoryLabel}`}
      className="group block w-full text-left"
    >
      <ProjectMedia
        src={project.image}
        alt={`${project.title} — ${categoryLabel} project by HenryB Designs`}
        ratio={tall ? "aspect-[3/4]" : "aspect-[4/3]"}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        imageClassName="group-hover:scale-[1.04]"
      />

      <div className="mt-3 flex items-start justify-between gap-3 border-t border-transparent pt-3 transition-colors duration-300 group-hover:border-line">
        <div>
          <p className="eyebrow">{categoryLabel}</p>
          <h3 className="mt-1.5 font-display text-lg leading-snug transition-colors duration-300 group-hover:text-ember sm:text-xl">
            {project.title}
          </h3>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-[0.6rem] tracking-[0.24em] text-stone">No. {number}</span>
          <span className="grid h-8 w-8 place-items-center border border-line text-ink/50 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
}
