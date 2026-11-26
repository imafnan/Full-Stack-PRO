import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AFNAN ALAM ANAN — Software Engineer & Solutions Platform",
    short_name: "ANAN",
    description: "3D Software Engineer Portfolio, Client Portal & Business Management Platform",
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#801CFF",
    icons: [{ src: "/brand/favicon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
