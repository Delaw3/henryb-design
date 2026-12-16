import Hero from "@/components/home/Hero";
import StudioStrip from "@/components/home/StudioStrip";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import Services from "@/components/home/Services";
import About from "@/components/home/About";
import CACSection from "@/components/home/CACSection";
import ContactCta from "@/components/home/ContactCta";
import { siteSettings } from "@/data/siteSettings";

// Content is served from MongoDB; refresh the homepage at most once per minute.
export const revalidate = 60;

export const metadata = {
  title: "Interior Architecture & Home Finishing in Nigeria",
  description: siteSettings.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <StudioStrip />
      <FeaturedProjects />
      <Services />
      <About />
      <CACSection />
      <ContactCta />
    </>
  );
}
