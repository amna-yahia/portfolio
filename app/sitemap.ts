import type { MetadataRoute } from "next";
import { pathOf, pieces, WALL_PATH } from "@/data/rooms";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [WALL_PATH, ...pieces.map(({ id }) => pathOf(id))].map((path) => ({
    url: new URL(path, siteUrl).href,
  }));
}
