import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, Gloock, Jost, Tilt_Neon } from "next/font/google";
import type { ReactNode } from "react";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { dimTheLights } from "@/lib/lights";
import { linkPreview, siteUrl } from "@/lib/site";
import "./globals.css";

const gloock = Gloock({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gloock",
  adjustFontFallback: false,
  fallback: ["Gloock stand-in"], // in globals.css
});

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

// These two are there for one word each, so they can come a little later.
const tiltNeon = Tilt_Neon({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-tilt-neon",
  preload: false,
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-aref-ruqaa",
  preload: false,
});

const fonts = [gloock, jost, tiltNeon, arefRuqaa]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  authors: [{ name: profile.name, url: siteUrl }],
  openGraph: linkPreview,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#6c7212",
  colorScheme: "light",
};

/** Tells search engines who this site is about. All of it is on the site too. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl.href,
  jobTitle: profile.title,
  address: {
    "@type": "PostalAddress",
    addressLocality: profile.city,
    addressCountry: profile.country,
  },
  // Newest first, so the first one is where I work now.
  worksFor: { "@type": "Organization", name: experience[0].place },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: experience[experience.length - 1].place,
  },
  sameAs: profile.links.map(({ href }) => href),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script below may add an attribute before React sees the page.
    <html lang="en" className={fonts} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: dimTheLights }} />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escaping "<" keeps the JSON from ever closing the script tag.
            __html: JSON.stringify(person).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
