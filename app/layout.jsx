import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsappFab from "@/components/layout/WhatsappFab";
import { siteSettings } from "@/data/siteSettings";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const shareTitle = "HenryB Designs — Interior Architecture & Home Finishing";
const shareImage = siteSettings.heroSlides[0];

export const metadata = {
  metadataBase: new URL(siteSettings.url),
  title: {
    default: shareTitle,
    template: "%s · HenryB Designs",
  },
  description: siteSettings.description,
  applicationName: siteSettings.legalName,
  authors: [{ name: siteSettings.legalName }],
  creator: siteSettings.legalName,
  keywords: [
    "interior design",
    "interior architecture",
    "home finishing",
    "furniture",
    "Awka",
    "Anambra",
    "Nigeria",
    "HenryB Designs",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  icons: {
    icon: "/images/logo-mark.png",
    apple: "/images/logo-mark.png",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: siteSettings.url,
    siteName: siteSettings.legalName,
    title: shareTitle,
    description: siteSettings.description,
    images: [
      {
        url: shareImage.src,
        width: 1600,
        height: 900,
        alt: shareImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: siteSettings.description,
    images: [shareImage.src],
  },
};

export const viewport = {
  themeColor: "#171310",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-ivory text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-[0.68rem] focus:uppercase focus:tracking-[0.2em] focus:text-ivory"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <WhatsappFab />
      </body>
    </html>
  );
}
