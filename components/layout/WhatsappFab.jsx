import { siteSettings } from "@/data/siteSettings";
import { WhatsApp } from "@/components/ui/icons";

/**
 * Persistent WhatsApp shortcut. Kept as a plain anchor so it ships zero
 * JavaScript and works before hydration.
 */
export default function WhatsappFab() {
  return (
    <a
      href={siteSettings.contact.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with HenryB Designs on WhatsApp"
      className="group fixed bottom-4 right-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-ivory/15 bg-ink text-ivory shadow-[0_18px_40px_-18px_rgba(23,19,16,0.7)] transition-colors duration-300 hover:border-flame hover:bg-flame hover:text-ink sm:bottom-7 sm:right-7 sm:h-14 sm:w-14"
    >
      <WhatsApp className="h-6 w-6" />
      <span className="sr-only">WhatsApp</span>
    </a>
  );
}
