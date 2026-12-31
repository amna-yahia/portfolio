import { profile } from "@/data/profile";

/** Where the site lives. Vercel tells us when it builds, on this computer it's the local server. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(host ? `https://${host}` : "http://localhost:3000");

/** What every link preview has in common. Its picture is app/opengraph-image.jpg. */
export const linkPreview = {
  type: "website",
  locale: "en_US",
  siteName: profile.name,
} as const;
