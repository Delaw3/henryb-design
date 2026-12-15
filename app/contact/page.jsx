import ContactForm from "@/components/contact/ContactForm";
import Reveal from "@/components/ui/Reveal";
import { siteSettings } from "@/data/siteSettings";
import { Clock, Mail, MapPin, Phone, WhatsApp } from "@/components/ui/icons";

export const metadata = {
  title: "Contact",
  description:
    "Speak with HenryB Designs about interior architecture, furniture and finishing projects. Studio in GRA, Awka, Anambra State, Nigeria.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact, address, hours, socials } = siteSettings;

  return (
    <>
      <section className="border-b border-line pb-12 pt-32 sm:pt-40">
        <div className="shell">
          <p className="eyebrow">Contact</p>
          <h1 className="display-xl mt-5 max-w-4xl">Tell us about the space.</h1>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-espresso/70">
            Whether it is a single room, a full residence or a commercial fit-out, we start with a
            conversation. Reach the studio directly, or send an enquiry with a few details.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="shell grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <dl className="divide-y divide-line border-y border-line">
              <div className="flex gap-4 py-5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-ember" />
                <div>
                  <dt className="eyebrow !text-[0.58rem]">Studio</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-espresso/80">
                    {address.line1}
                    <br />
                    {address.line2}
                    <br />
                    {address.line3}
                    <span className="mt-2 block text-[0.72rem] text-stone">{address.note}</span>
                  </dd>
                </div>
              </div>

              <div className="flex gap-4 py-5">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-ember" />
                <div>
                  <dt className="eyebrow !text-[0.58rem]">Telephone</dt>
                  <dd className="mt-2 space-y-1 text-sm text-espresso/80">
                    {contact.phones.map((phone) => (
                      <p key={phone.href}>
                        <a href={phone.href} className="transition-colors hover:text-ember">
                          {phone.label}
                        </a>
                      </p>
                    ))}
                  </dd>
                </div>
              </div>

              <div className="flex gap-4 py-5">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-ember" />
                <div>
                  <dt className="eyebrow !text-[0.58rem]">Email</dt>
                  <dd className="mt-2 text-sm text-espresso/80">
                    <a href={contact.emailHref} className="break-all transition-colors hover:text-ember">
                      {contact.email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex gap-4 py-5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-ember" />
                <div>
                  <dt className="eyebrow !text-[0.58rem]">Opening hours</dt>
                  <dd className="mt-2 space-y-1 text-sm text-espresso/80">
                    {hours.map((entry) => (
                      <p key={entry.days}>
                        {entry.days} — {entry.time}
                      </p>
                    ))}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-dark"
              >
                <WhatsApp className="h-4 w-4" />
                WhatsApp the studio
              </a>
              <p className="text-[0.7rem] uppercase tracking-[0.2em] text-stone">
                or follow
              </p>
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.7rem] uppercase tracking-[0.2em] text-ink underline-offset-4 transition-colors hover:text-ember hover:underline"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="border border-line bg-paper p-6 sm:p-10">
            <h2 className="font-display text-2xl">Start a project</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-espresso/70">
              Share a few details and we will reply with next steps. Fields marked required are
              needed so we can respond properly.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
