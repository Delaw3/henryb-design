import ProjectsGallery from "@/components/projects/ProjectsGallery";
import { getFilterOptions } from "@/data/categories";
import { getAllProjects, getTotalProjectCount } from "@/lib/projects";

export const metadata = {
  title: "The Portfolio",
  description:
    "Browse 155 HenryB Designs projects across eleven disciplines — sitting rooms, kitchens, bedrooms, exteriors, wall design, furniture and more.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  const filters = getFilterOptions();
  const total = getTotalProjectCount();

  return (
    <>
      <section className="border-b border-line pb-12 pt-32 sm:pt-40">
        <div className="shell">
          <p className="eyebrow">The portfolio · {total} projects</p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="display-xl max-w-3xl">Interiors, archived by discipline.</h1>
            <p className="max-w-sm text-sm leading-relaxed text-espresso/70">
              From sitting rooms and kitchens to façades, boutiques and workplaces — a working
              archive of {total} projects across eleven disciplines, each installed by our studio.
            </p>
          </div>
        </div>
      </section>

      <ProjectsGallery projects={projects} filters={filters} />
    </>
  );
}
