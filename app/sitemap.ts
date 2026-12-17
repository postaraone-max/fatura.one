import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.fatura.one";
  const now = new Date();

  const routes = [
    "",
    "/en",
    "/sv",
    "/ar",
    "/ku",
    "/gratis-faktureringsprogram",
    "/sv/faktura-pa-arabiska",
    "/sv/faktura-pa-kurdiska",
  ];

  return routes.map((path, index) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: index === 0 ? "daily" : "weekly",
    priority: path === "" || ["/en", "/sv", "/ar", "/ku"].includes(path) ? 1.0 : 0.8,
  }));
}