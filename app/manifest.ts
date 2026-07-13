import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Food Tracker",
    short_name: "Food Tracker",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf7",
    theme_color: "#ff6b4a",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}
