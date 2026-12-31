import SectionNav, { type NavItem } from "@/components/SectionNav";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import { getResumes } from "@/lib/resume";

/* The ids here are the section ids on the page, in page order. */
const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact", emphasis: true },
];

/* The page has to be prerendered: lib/resume.ts looks for the PDFs in public/
   while it builds, and that folder is not on disk when a serverless host
   renders on request. This turns any slip into a build error. */
export const dynamic = "error";

export default function Home() {
  const resumes = getResumes();

  return (
    <>
      <SiteHeader />
      {/* Fixed to the bottom of the screen, but ahead of the content in the
          document so keyboard and screen reader users reach it first. */}
      <SectionNav items={NAV_ITEMS} />
      <main id="main">
        <Hero resume={resumes[0]} />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact resumes={resumes} />
      </main>
      <SiteFooter />
    </>
  );
}
