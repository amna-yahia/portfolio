import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Karla, Shrikhand } from "next/font/google";
import { roles } from "@/data/experience";
import { profile } from "@/data/profile";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
});

// The italic only appears below the fold (section subheads), so it is not
// preloaded with the rest. It loads when the first italic line needs it.
const frauncesItalic = Fraunces({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-fraunces-italic",
  preload: false,
});

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-karla",
});

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-shrikhand",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-caveat",
});

const title = `${profile.name} | ${profile.title}`;
const description = `I'm ${profile.name}, a software engineer in ${profile.location}. I build AI-powered products and work across frontend, backend integrations, and software architecture.`;

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: profile.name }],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2e7d0",
  colorScheme: "light",
  // Lets the page reach the screen edges on phones with a notch or a home
  // bar. The CSS keeps content clear of both with env(safe-area-inset-*).
  viewportFit: "cover",
};

/** Tells search engines who this page is about. All of it is on the page too. */
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  address: profile.location,
  // The roles are listed newest first, so the first one is the current job.
  worksFor: { "@type": "Organization", name: roles[0].company },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Cairo University" },
  sameAs: profile.links.map((link) => link.href),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${frauncesItalic.variable} ${karla.variable} ${shrikhand.variable} ${caveat.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escaping "<" keeps the JSON from ever closing the script tag.
            __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
