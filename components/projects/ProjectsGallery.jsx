"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import ProjectCard from "@/components/projects/ProjectCard";
import Pagination from "@/components/projects/Pagination";
import { getCategoryLabel } from "@/data/categoryLabels";

const PER_PAGE = 10;

/**
 * Client-side gallery: filtering, pagination and the lightbox. The data and
 * category list are supplied by the server page (see app/projects/page.jsx),
 * so this component never talks to the data source directly.
 */
export default function ProjectsGallery({ projects, filters }) {
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });
  const gridRef = useRef(null);
  const readyRef = useRef(false);

  const filtered = useMemo(
    () =>
      category === "all"
        ? projects
        : projects.filter((project) => project.category === category),
    [projects, category]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);
  const activeLabel = getCategoryLabel(category);

  const slides = useMemo(
    () =>
      filtered.map((project) => ({
        src: project.image,
        title: project.title,
        description: getCategoryLabel(project.category),
      })),
    [filtered]
  );

  /* Restore filters / deep-linked project from the URL after hydration.
     Reading an external store (the address bar) after mount is exactly what
     this effect is for; the state writes happen once, not in a loop. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category");
    const requestedPage = Number.parseInt(params.get("page") ?? "", 10);
    const projectKey = params.get("project");

    const validCategory =
      requestedCategory && filters.some((filter) => filter.slug === requestedCategory)
        ? requestedCategory
        : "all";
    const list =
      validCategory === "all"
        ? projects
        : projects.filter((project) => project.category === validCategory);

    if (validCategory !== "all") setCategory(validCategory);
    if (Number.isFinite(requestedPage) && requestedPage > 0) setPage(requestedPage);

    if (projectKey) {
      const index = list.findIndex((project) => project.key === projectKey);
      if (index >= 0) setLightbox({ open: true, index });
    }

    readyRef.current = true;
  }, [filters, projects]);
  /* eslint-enable react-hooks/set-state-in-effect */

  /* Mirror state into the address bar without triggering a navigation. */
  useEffect(() => {
    if (!readyRef.current) return;
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (currentPage > 1) params.set("page", String(currentPage));
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [category, currentPage]);

  const selectCategory = useCallback((slug) => {
    setCategory(slug);
    setPage(1);
  }, []);

  const changePage = useCallback((next) => {
    setPage(next);
    requestAnimationFrame(() => {
      gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  return (
    <div>
      <div className="sticky top-[76px] z-30 border-b border-line bg-ivory/92 backdrop-blur">
        <div className="shell no-scrollbar flex items-center gap-2 overflow-x-auto py-3">
          {filters.map((filter) => {
            const active = filter.slug === category;
            return (
              <button
                key={filter.slug}
                type="button"
                onClick={() => selectCategory(filter.slug)}
                aria-pressed={active}
                className={`shrink-0 border px-4 py-2 text-[0.64rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${
                  active
                    ? "border-ink bg-ink text-ivory"
                    : "border-line text-espresso/70 hover:border-ink hover:text-ink"
                }`}
              >
                {filter.label}
                <span className={`ml-2 text-[0.58rem] ${active ? "text-ivory/60" : "text-stone"}`}>
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div ref={gridRef} className="shell scroll-mt-[150px] py-10 sm:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-espresso/70">
            Showing{" "}
            <span className="text-ink">
              {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + PER_PAGE, filtered.length)}
            </span>{" "}
            of <span className="text-ink">{filtered.length}</span> {activeLabel.toLowerCase()}
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.28em] text-stone">
            Page {currentPage} of {totalPages}
          </p>
        </div>

        {visible.length === 0 ? (
          <p className="py-20 text-center text-sm text-espresso/70">
            No projects in this category yet.
          </p>
        ) : (
          <ul className="mt-8 grid grid-cols-1 items-start gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
            {visible.map((project, offset) => {
              const absolute = start + offset;
              return (
                <li key={project.key}>
                  <ProjectCard
                    project={project}
                    categoryLabel={getCategoryLabel(project.category)}
                    tall={absolute % 5 === 0 || absolute % 5 === 3}
                    onOpen={() => setLightbox({ open: true, index: absolute })}
                  />
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="mt-14">
            <Pagination currentPage={currentPage} totalPages={totalPages} onChange={changePage} />
          </div>
        )}
      </div>

      <Lightbox
        open={lightbox.open}
        close={() => setLightbox((previous) => ({ ...previous, open: false }))}
        index={lightbox.index}
        slides={slides}
        plugins={[Captions, Counter]}
        captions={{ showToggle: false, descriptionTextAlign: "center" }}
        carousel={{ padding: 0, spacing: 0, preload: 2 }}
        animation={{ fade: 240, swipe: 280 }}
        styles={{ container: { backgroundColor: "rgb(20, 17, 14)" } }}
        on={{
          view: ({ index }) => setLightbox((previous) => ({ ...previous, index })),
        }}
      />

    </div>
  );
}
