import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SiteMotion } from "@/components/Motion";
import { site } from "@/lib/site";
import { siteGraph } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Black Reef | Web, app and software development in Mauritius",
    template: "%s | Black Reef",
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
    title: "Black Reef | Web, app and software development in Mauritius",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Black Reef | Web, app and software development in Mauritius",
    description: site.description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <SiteMotion />
        <JsonLd data={siteGraph} />
      </body>
    </html>
  );
}
