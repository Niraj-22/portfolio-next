import type { MetadataRoute } from "next";
import { profile, site } from "@/content/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name}, ${profile.jobTitle}`,
    short_name: profile.name,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#fafafa",
    theme_color: "#111114",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
