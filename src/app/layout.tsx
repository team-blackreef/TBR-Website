import type { Metadata, Viewport } from "next";
import { Geist, Newsreader } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SiteMotion } from "@/components/Motion";
import { site } from "@/lib/site";
import { siteGraph } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

// Headings: a light editorial serif. The optical-size axis keeps large
// headlines fine and small ones sturdy.
const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

// Reading and interface text.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Team BlackReef | Web, app and software development in Mauritius",
    template: "%s | Team BlackReef",
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_MU",
    url: "/",
    title: "Team BlackReef | Web, app and software development in Mauritius",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Team BlackReef | Web, app and software development in Mauritius",
    description: site.description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${geist.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <SiteMotion />
        <JsonLd data={siteGraph} />
        <Analytics />
      </body>
    </html>
  );
}
