import Link from "next/link";
import { getFeaturedProjects } from "@/lib/projects";
import { getCategoryLabel } from "@/data/categoryLabels";
import ProjectMedia from "@/components/shared/ProjectMedia";
import Reveal from "@/components/ui/Reveal";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";

const LAYOUT = [
  "lg:col-span-7",
  "lg:col-span-5 lg:pt-24",
  "lg:col-span-5",
  "lg:col-span-7 lg:pt-16",
];

const RATIOS = ["aspect-[4/3]", "aspect-[3/4]", "aspect-[3/4]", "aspect-[4/3]"];

export default async function FeaturedProjects() {
  const featured = await getFeaturedProjects(4);

  return (
    <section id="projects" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 className="display-lg mt-4 max-w-xl">
              A portfolio of quiet detail.
            </h2>
          </div>

          <Link href="/projects" className="link-rule shrink-0 text-ember sm:mb-2">
            All projects
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-16">
          {featured.map((project, index) => {
            const category = getCategoryLabel(project.category);

            return (
              <Reveal
                key={project.key}
                delay={index * 0.06}
                className={`${LAYOUT[index] ?? "lg:col-span-6"}`}
              >
                <Link
                  href={`/projects?project=${project.key}`}
                  className="group block"
                  aria-label={`Open ${project.title} in the portfolio`}
                >
                  <ProjectMedia
                    src={project.image}
                    alt={`${project.title} — ${category} project by HenryB Designs`}
                    ratio={RATIOS[index] ?? "aspect-[4/3]"}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 55vw"
                    imageClassName="group-hover:scale-[1.035]"
                  />

                  <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-4">
                    <div>
                      <p className="eyebrow">{category}</p>
                      <h3 className="mt-2 font-display text-2xl leading-tight transition-colors duration-300 group-hover:text-ember">
                        {project.title}
                      </h3>
                    </div>
                    <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center border border-line text-ink/55 transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
