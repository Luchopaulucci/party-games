import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PartyPack",
    short_name: "PartyPack",
    description: "Juegos de celu para la juntada. Online o pasate el teléfono.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#dceeff",
    lang: "es-AR",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
