import Image from "next/image";
import Link from "next/link";
import { navigation, siteSettings } from "@/data/siteSettings";
import { getTotalProjectCount } from "@/lib/projects";
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, Phone } from "@/components/ui/icons";

export default async function Footer() {
  const year = new Date().getFullYear();
  const total = await getTotalProjectCount();

  return (
    <footer className="border-t border-ivory/10 bg-ink text-ivory/70">
      <div className="shell py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr_0.8fr_0.9fr]">
          <div>
            <Image
              src="/images/logo-white.png"
              alt="HenryB Designs Ltd"
              width={3792}
              height={1261}
              className="h-9 w-auto"
            />
            <p className="mt-6 max-w-xs text-sm leading-relaxed">{siteSettings.tagline}</p>
            <p className="mt-4 text-sm text-ivory/45">
              {total} projects · Est. {siteSettings.founded} · Awka, Nigeria
            </p>
            <div className="mt-7 flex items-center gap-3">
              {siteSettings.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`HenryB Designs on ${social.label}`}
                  className="grid h-10 w-10 place-items-center border border-ivory/20 text-ivory/70 transition-colors hover:border-flame hover:text-flame"
                >
                  {social.label === "Instagram" ? <Instagram /> : <Facebook />}
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow-light">Explore</p>
            <ul className="mt-5 space-y-3 text-sm">
              {navigation.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-flame"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow-light">Studio</p>
            <address className="mt-5 space-y-3 text-sm not-italic leading-relaxed">
              <p className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-flame" />
                <span>
                  {siteSettings.address.line1}
                  <br />
                  {siteSettings.address.line2}
                  <br />
                  {siteSettings.address.line3}
                </span>
              </p>
              <p className="text-ivory/40">{siteSettings.address.note}</p>
            </address>
          </div>

          <div>
            <p className="eyebrow-light">Enquiries</p>
            <ul className="mt-5 space-y-3 text-sm">
              {siteSettings.contact.phones.map((phone) => (
                <li key={phone.href}>
                  <a href={phone.href} className="flex items-center gap-3 transition-colors hover:text-flame">
                    <Phone className="h-4 w-4 text-flame" />
                    {phone.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={siteSettings.contact.emailHref}
                  className="flex items-center gap-3 break-all transition-colors hover:text-flame"
                >
                  <Mail className="h-4 w-4 shrink-0 text-flame" />
                  {siteSettings.contact.email}
                </a>
              </li>
            </ul>
            <a
              href={siteSettings.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="link-rule mt-7 text-ivory hover:text-flame"
            >
              WhatsApp the studio
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-xs text-ivory/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteSettings.legalName}. All rights reserved.
          </p>
          <p>Registered with the Corporate Affairs Commission, Nigeria.</p>
          <a href="#main" className="transition-colors hover:text-ivory">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
