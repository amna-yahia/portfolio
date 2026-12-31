import type { ReactNode } from "react";
import Gallery from "@/components/gallery/Gallery";
import Wall from "@/components/gallery/Wall";
import AboutRoom from "@/components/rooms/AboutRoom";
import BeyondRoom from "@/components/rooms/BeyondRoom";
import ContactRoom from "@/components/rooms/ContactRoom";
import ExperienceRoom from "@/components/rooms/ExperienceRoom";
import ProjectsRoom from "@/components/rooms/ProjectsRoom";
import SkillsRoom from "@/components/rooms/SkillsRoom";

/**
 * The whole gallery is in the layout and not in the pages, because a layout
 * stays when the address changes. That's what lets the camera move from the
 * wall into a room without anything being built again.
 */
export default function GalleryLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Gallery
        wall={<Wall />}
        rooms={
          <>
            <AboutRoom />
            <ExperienceRoom />
            <ProjectsRoom />
            <BeyondRoom />
            <SkillsRoom />
            <ContactRoom />
          </>
        }
      />
      {children}
    </>
  );
}
