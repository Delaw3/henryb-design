import { getProjectCategories } from "@/data/categories";
import { getTotalProjectCount } from "@/lib/projects";
import { siteSettings } from "@/data/siteSettings";

/**
 * Quiet credibility strip under the hero: facts already true of the studio,
 * derived from the data layer and site settings.
 */
export default async function StudioStrip() {
  const [totalProjects, categories] = await Promise.all([
    getTotalProjectCount(),
    getProjectCategories(),
  ]);

  const stats = [
    { value: String(siteSettings.founded), label: "Studio founded" },
    { value: String(totalProjects), label: "Projects in the archive" },
    { value: String(categories.length), label: "Design disciplines" },
    { value: "CAC", label: "Registered in Nigeria" },
  ];

  return (
    <section aria-label="Studio at a glance" className="border-b border-line bg-ivory">
      <div className="shell grid grid-cols-2 gap-y-8 py-10 sm:py-12 lg:grid-cols-4 lg:gap-y-0">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-0 lg:px-8 ${
              index > 0 ? "lg:border-l lg:border-line" : ""
            } ${index % 2 === 1 ? "border-l border-line pl-6 lg:pl-8" : ""}`}
          >
            <p className="font-display text-4xl leading-none text-ink sm:text-[2.6rem]">
              {stat.value}
            </p>
            <p className="eyebrow mt-3">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
