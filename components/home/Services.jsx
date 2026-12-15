import Link from "next/link";
import { siteSettings } from "@/data/siteSettings";
import Reveal from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/icons";

export default function Services() {
  return (
    <section
      id="services"
      className="scroll-mt-24 border-y border-line bg-paper py-20 sm:py-28"
    >
      <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.35fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Services</p>
          <h2 className="display-lg mt-4">A studio built around the details.</h2>
          <p className="prose-editorial mt-5 max-w-sm">
            We provide professional design and furnishing services to make your spaces stunning and
            functional — shaping each room around the way it is lived in.
          </p>
          <Link href="/contact" className="link-rule mt-8 text-ember">
            Discuss your project
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="border-t border-line">
          {siteSettings.services.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.05}>
              <article className="group grid gap-4 border-b border-line py-8 sm:grid-cols-[3rem_1fr] sm:gap-8 sm:py-10">
                <span className="font-display text-lg text-stone">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl leading-tight transition-colors duration-300 group-hover:text-ember sm:text-[1.75rem]">
                      {service.title}
                    </h3>
                    <span className="text-[0.68rem] uppercase tracking-[0.24em] text-stone">
                      {service.summary}
                    </span>
                  </div>
                  <p className="prose-editorial mt-3 max-w-xl">{service.detail}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
