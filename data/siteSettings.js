/**
 * Studio-wide content and configuration.
 *
 * Everything here is static copy that already exists on the current website
 * (contact details, founder, CAC registration) plus presentation metadata.
 * Phase 2 will move the editable parts into a `siteSettings` collection; the
 * shape below is already document-friendly (plain objects, stable keys).
 */

const SUPABASE = "https://pvjwquzgfkspweijebwb.supabase.co/storage/v1/object/public/henryB-designs";

export const siteSettings = {
  name: "HenryB Designs",
  legalName: "HenryB Designs Ltd",
  founded: 2016,
  founder: {
    name: "Mr. Henry Okagbue",
    role: "Creative Director & Founder",
  },
  tagline:
    "Interior architecture, furniture and finishing — from the first sketch to the final detail.",
  description:
    "HenryB Designs Ltd is an interior architecture and home-finishing studio creating refined residential, boutique and workplace interiors from Awka, Nigeria.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://henryb-design.vercel.app",

  contact: {
    phones: [
      { label: "0703 298 7289", href: "tel:+2347032987289" },
      { label: "0706 462 2126", href: "tel:+2347064622126" },
    ],
    email: "henrybdesignsltd@gmail.com",
    emailHref: "mailto:henrybdesignsltd@gmail.com",
    whatsappNumber: "2347032987289",
    whatsappHref: "https://wa.me/2347032987289",
  },

  address: {
    line1: "09 Rear Admiral Ozojiofor Avenue",
    line2: "GRA, Awka",
    line3: "Anambra State, Nigeria",
    note: "Studio visits by appointment",
  },

  hours: [
    { days: "Monday – Saturday", time: "9:00am – 5:00pm" },
    { days: "Sunday", time: "Closed" },
  ],

  // Platform links carried over from the current site.
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "Facebook", href: "https://www.facebook.com/" },
  ],

  media: {
    cacCertificate: `${SUPABASE}/CAC/cac.jpg`,
    founderPortrait: `${SUPABASE}/Profile/profile-picture.jpg`,
  },

  heroSlides: [
    {
      src: `${SUPABASE}/Projects/c-building.jpg`,
      alt: "Contemporary residential façade designed by HenryB Designs",
      caption: "Residential façade",
      discipline: "Exterior",
    },
    {
      src: `${SUPABASE}/Projects/c-sittingroom.jpg`,
      alt: "Warm, layered living room interior with custom furniture",
      caption: "Living room",
      discipline: "Interior",
    },
    {
      src: `${SUPABASE}/Projects/c-bath.jpg`,
      alt: "Bathroom finished in stone and warm metals",
      caption: "Bath & wellness",
      discipline: "Detail",
    },
    {
      src: `${SUPABASE}/Projects/c-pool.jpg`,
      alt: "Outdoor terrace and pool at dusk",
      caption: "Outdoor living",
      discipline: "Exterior",
    },
  ],

  services: [
    {
      title: "Interior Design",
      summary: "Stylish indoor spaces with comfort and function.",
      detail:
        "Complete interior schemes — spatial planning, lighting, materials, joinery and finishing — for homes, offices and boutiques.",
    },
    {
      title: "Exterior Design",
      summary: "Beautiful outdoor designs that impress.",
      detail:
        "Façades, outdoor living and landscape detailing that extend the interior language of a building to its surroundings.",
    },
    {
      title: "Modern Furniture",
      summary: "Sleek furniture for modern homes and offices.",
      detail:
        "Custom and sourced furniture, built and installed to fit each space, its proportions and the way it is used every day.",
    },
  ],
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/#services" },
  { label: "Studio", href: "/#studio" },
  { label: "Contact", href: "/contact" },
];

export default siteSettings;
