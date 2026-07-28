import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Report A Thulla",
    short_name: "RAT Map",
    description: "Citizen-powered, time-limited police presence reports.",
    start_url: "/",
    display: "standalone",
    background_color: "#11110f",
    theme_color: "#e7331a",
    orientation: "portrait-primary",
    categories: ["news", "social"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
