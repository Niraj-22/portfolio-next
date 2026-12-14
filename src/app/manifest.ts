import type { MetadataRoute } from "next";
import { profile, site } from "@/content/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: "Niraj",
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#EEF0F3",
    theme_color: "#1A1533",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
