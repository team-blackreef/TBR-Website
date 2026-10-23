import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { lastModified } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const priority = { "/": 1, "/services": 0.9, "/contact": 0.8, "/about": 0.7, "/privacy": 0.3 };
  return Object.entries(lastModified).map(([path, date]) => ({
    url: path === "/" ? site.url : `${site.url}${path}`,
    lastModified: date,
    changeFrequency: "monthly",
    priority: priority[path as keyof typeof priority] ?? 0.8, // service pages
  }));
}
