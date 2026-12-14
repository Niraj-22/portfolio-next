import type { MetadataRoute } from "next";
import { site } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified: site.updated, changeFrequency: "monthly", priority: 1 },
    {
      url: `${site.url}/niraj-chordia-resume.pdf`,
      lastModified: site.updated,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
