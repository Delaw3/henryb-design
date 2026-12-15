import Link from "next/link";
import { siteSettings } from "@/data/siteSettings";
import ProjectMedia from "@/components/shared/ProjectMedia";
import Reveal from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/icons";

export default function About() {
  return (
    <section id="studio" className="scroll-mt-24 py-20 sm:py-28">
      <div className="shell grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <ProjectMedia
            src={siteSettings.media.founderPortrait}
            alt="Mr. Henry Okagbue, founder and creative director of HenryB Designs"
            ratio="aspect-[4/5]"
            sizes="(max-width: 1024px) 100vw, 45vw"
            objectPosition="top"
          />

          <div className="absolute -bottom-6 right-4 hidden border border-line bg-ivory px-7 py-5 sm:block">
            <p className="font-display text-3xl leading-none">{siteSettings.founded}</p>
            <p className="eyebrow mt-2">Founded</p>
          </div>
        </Reveal>

        <div>
          <p className="eyebrow">The studio</p>
          <h2 className="display-lg mt-4">Who we are</h2>

          <p className="prose-editorial mt-6">
            HenryB Designs Ltd is a company specialized in architectural interior and exterior
            projects from start to finish. We handle both local and international projects that
            require our design, management skills, and furniture fixings for both real estate
            developers and personal property owners.
          </p>
          <p className="prose-editorial mt-4">
            HenryB Designs Ltd was founded in the year {siteSettings.founded} by{" "}
            {siteSettings.founder.name} (Creative Director), with the vision to bring elegance,
            functionality, and modern design to every space.
          </p>

          <div className="mt-9 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
            <div>
              <p className="font-display text-2xl">Henry Okagbue</p>
              <p className="eyebrow mt-1">Creative Director &amp; Founder</p>
            </div>
            <Link href="/contact" className="link-rule text-ember">
              Visit the studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
