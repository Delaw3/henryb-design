/**
 * Windowed page numbers: always readable, never 16 buttons in a row.
 */
function pageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, 4, "gap-end", total];
  if (current >= total - 2) return [1, "gap-start", total - 3, total - 2, total - 1, total];
  return [1, "gap-start", current - 1, current, current + 1, "gap-end", total];
}

export default function Pagination({ currentPage, totalPages, onChange }) {
  const pages = pageWindow(currentPage, totalPages);
  const base =
    "grid h-10 min-w-10 place-items-center border px-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <nav aria-label="Portfolio pagination" className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${base} border-line text-espresso/70 hover:border-ink hover:text-ink`}
      >
        Prev
      </button>

      {pages.map((page) =>
        typeof page === "number" ? (
          <button
            key={page}
            type="button"
            onClick={() => onChange(page)}
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Go to page ${page}`}
            className={`${base} ${
              page === currentPage
                ? "border-ink bg-ink text-ivory"
                : "border-line text-espresso/70 hover:border-ink hover:text-ink"
            }`}
          >
            {page}
          </button>
        ) : (
          <span key={page} aria-hidden="true" className="px-2 text-sm text-stone">
            …
          </span>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${base} border-line text-espresso/70 hover:border-ink hover:text-ink`}
      >
        Next
      </button>
    </nav>
  );
}
