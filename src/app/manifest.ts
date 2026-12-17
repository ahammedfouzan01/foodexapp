import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "foodex — Real taste. Real goodness.",
    short_name: "foodex",
    description: "Good food, great days. Meals, snacks and pantry favourites delivered to your door.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#173b31",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
