// Page metadata and structured data (schema.org JSON-LD) built from site.ts.
// Next merges metadata shallowly, so each page must set its own openGraph and
// twitter blocks or it inherits the home page's title and URL.

import type { Metadata } from "next";
import { faqs, services, site, team } from "@/lib/site";
import { servicePages } from "@/lib/servicePages";

// Bump when page content changes; used for <lastmod> in the sitemap.
export const lastModified = {
  "/": "2026-11-12",
  "/services": "2026-11-12",
  "/about": "2026-11-12",
  "/contact": "2026-11-12",
  "/privacy": "2026-12-15",
  "/services/websites": "2026-11-12",
  "/services/apps": "2026-11-12",
  "/services/software": "2026-11-12",
  "/services/design": "2026-11-12",
  "/services/security": "2026-11-12",
  "/services/care": "2026-11-12",
} as const;

export type Path = keyof typeof lastModified;

const ogImage = {
  url: "/og.png?v=2",
  width: 1200,
  height: 630,
  alt: "Team BlackReef, a software studio in Mauritius",
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: Path;
}): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${site.name}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_MU",
      url: path,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage] },
  };
}

const orgId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

const url = (path: string) => (path === "/" ? site.url : `${site.url}${path}`);

// Sitewide: the business and the website, rendered in the root layout.
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": orgId,
      name: site.name,
      alternateName: ["Team Black Reef", "Black Reef", "TeamBlackReef", "Black Reef Mauritius"],
      legalName: site.legalName,
      url: site.url,
      logo: `${site.url}/brand/badge.png`,
      image: `${site.url}/og.png?v=2`,
      email: site.email,
      description: site.description,
      slogan: "Software, built properly.",
      address: { "@type": "PostalAddress", addressCountry: "MU" },
      areaServed: [{ "@type": "Country", name: "Mauritius" }, "Worldwide"],
      knowsAbout: [
        "Web development",
        "Mobile app development",
        "Custom software development",
        "Product design",
        "UX design",
        "Cybersecurity",
        "Network security",
      ],
      founder: team.map((m) => ({
        "@type": "Person",
        name: m.fullName ?? m.name,
        sameAs: [m.linkedin, m.website, m.github, m.instagram].filter(Boolean),
      })),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: site.email,
        url: `${site.url}/contact`,
        availableLanguage: "English",
      },
      sameAs: [site.instagram, site.linkedin],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: site.url,
      name: site.name,
      inLanguage: "en",
      publisher: { "@id": orgId },
    },
  ],
};

function breadcrumbs(name: string, path: Path) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name, item: url(path) },
    ],
  };
}

function webPage(type: string, name: string, path: Path, extra: object = {}) {
  return {
    "@type": type,
    "@id": `${url(path)}#webpage`,
    url: url(path),
    name,
    isPartOf: { "@id": websiteId },
    about: { "@id": orgId },
    dateModified: lastModified[path],
    inLanguage: "en",
    ...extra,
  };
}

export const homeGraph = {
  "@context": "https://schema.org",
  "@graph": [
    webPage("WebPage", "Team BlackReef", "/"),
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export const servicesGraph = {
  "@context": "https://schema.org",
  "@graph": [
    webPage("WebPage", "Services", "/services"),
    breadcrumbs("Services", "/services"),
    ...services.map((sv) => ({
      "@type": "Service",
      "@id": `${site.url}/services/${sv.id}#service`,
      name: sv.name,
      serviceType: sv.name,
      description: `${sv.summary} ${sv.detail}`,
      url: `${site.url}/services/${sv.id}`,
      provider: { "@id": orgId },
      areaServed: [{ "@type": "Country", name: "Mauritius" }, "Worldwide"],
    })),
  ],
};

export const aboutGraph = {
  "@context": "https://schema.org",
  "@graph": [
    webPage("AboutPage", "About", "/about", { mainEntity: { "@id": orgId } }),
    breadcrumbs("About", "/about"),
    ...team.map((m) => ({
      "@type": "Person",
      name: m.name,
      jobTitle: m.role,
      image: `${site.url}${m.photo}`,
      worksFor: { "@id": orgId },
    })),
  ],
};

export const contactGraph = {
  "@context": "https://schema.org",
  "@graph": [
    webPage("ContactPage", "Contact", "/contact", { mainEntity: { "@id": orgId } }),
    breadcrumbs("Contact", "/contact"),
  ],
};

export const privacyGraph = {
  "@context": "https://schema.org",
  "@graph": [webPage("WebPage", "Privacy policy", "/privacy"), breadcrumbs("Privacy policy", "/privacy")],
};

/** A service page: the service itself, where it sits, and its questions. */
export function servicePageGraph(id: (typeof services)[number]["id"]) {
  const sv = services.find((s) => s.id === id)!;
  const page = servicePages[id];
  const path = `/services/${id}` as Path;
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage("WebPage", page.title, path),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: "Services", item: url("/services") },
          { "@type": "ListItem", position: 3, name: sv.name, item: url(path) },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url(path)}#service`,
        name: page.title,
        serviceType: sv.name,
        description: page.description,
        url: url(path),
        provider: { "@id": orgId },
        areaServed: [{ "@type": "Country", name: "Mauritius" }, "Worldwide"],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
