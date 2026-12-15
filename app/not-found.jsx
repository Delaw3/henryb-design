import Link from "next/link";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="flex min-h-[82svh] items-center bg-ink text-ivory">
      <div className="shell py-32">
        <p className="eyebrow-light">Error 404</p>
        <h1 className="display-xl mt-4 max-w-2xl">This room doesn’t exist.</h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/60">
          The page you were looking for has moved, or was never part of the archive. The studio and
          the full portfolio are still here.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-light">
            Back to the studio
          </Link>
          <Link href="/projects" className="btn btn-outline-light">
            Browse the portfolio
          </Link>
        </div>
      </div>
    </section>
  );
}
