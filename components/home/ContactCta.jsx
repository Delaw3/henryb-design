import Link from "next/link";
import { siteSettings } from "@/data/siteSettings";
import Reveal from "@/components/ui/Reveal";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "@/components/ui/icons";

export default function ContactCta() {
  const { contact, address, hours } = siteSettings;

  return (
    <section id="contact" className="scroll-mt-24 bg-ink py-20 text-ivory sm:py-28">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <p className="eyebrow-light">Contact</p>
            <h2 className="display-lg mt-4 text-ivory">
              Let’s shape your
              <br />
              next space.
            </h2>
            <p className="mt-5 max-w-md text-[0.98rem] leading-[1.8] text-ivory/60">
              Tell us about the room, the building or the life you want it to hold. We will take it
              from the first sketch to the final detail.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light"
              >
                WhatsApp the studio
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link href="/contact" className="btn btn-outline-light">
                Contact details
              </Link>
            </div>
          </div>

          <Reveal>
            <dl className="grid gap-8 sm:grid-cols-2">
              <div className="border-t border-ivory/15 pt-5">
                <dt className="eyebrow-light flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-flame" />
                  Studio
                </dt>
                <dd className="mt-3 text-sm leading-relaxed text-ivory/70">
                  {address.line1}
                  <br />
                  {address.line2}
                  <br />
                  {address.line3}
                </dd>
              </div>

              <div className="border-t border-ivory/15 pt-5">
                <dt className="eyebrow-light flex items-center gap-2">
                  <Clock className="h-4 w-4 text-flame" />
                  Hours
                </dt>
                <dd className="mt-3 space-y-1 text-sm leading-relaxed text-ivory/70">
                  {hours.map((entry) => (
                    <p key={entry.days}>
                      {entry.days} — {entry.time}
                    </p>
                  ))}
                </dd>
              </div>

              <div className="border-t border-ivory/15 pt-5">
                <dt className="eyebrow-light flex items-center gap-2">
                  <Phone className="h-4 w-4 text-flame" />
                  Telephone
                </dt>
                <dd className="mt-3 space-y-1 text-sm leading-relaxed">
                  {contact.phones.map((phone) => (
                    <p key={phone.href}>
                      <a href={phone.href} className="transition-colors hover:text-flame">
                        {phone.label}
                      </a>
                    </p>
                  ))}
                </dd>
              </div>

              <div className="border-t border-ivory/15 pt-5">
                <dt className="eyebrow-light flex items-center gap-2">
                  <Mail className="h-4 w-4 text-flame" />
                  Email
                </dt>
                <dd className="mt-3 text-sm leading-relaxed">
                  <a
                    href={contact.emailHref}
                    className="break-all transition-colors hover:text-flame"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
