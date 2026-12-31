type Role = {
  company: string;
  title: string;
  period: string;
  summary: string;
  points: string[];
  /** Optional pointer to a longer write-up elsewhere on the page. */
  more?: { label: string; href: string };
};

export const roles: Role[] = [
  {
    company: "YOUXEL Technology",
    title: "Software Engineer",
    period: "Feb 2026 – Present",
    summary:
      "I work on TORUK, an AI platform for building AI agents, publishing them, and integrating them into existing systems.",
    points: [
      "Own features end to end.",
      "Work on frontend architecture across TORUK Core, Connect, and the SDK.",
      "Build agent publishing and deployment workflows.",
      "Help bring AI capabilities into YOUXEL's other products.",
    ],
    more: { label: "Read the TORUK case study", href: "#toruk" },
  },
  {
    company: "Cultiv Bureau",
    title: "Frontend Developer",
    period: "Jul 2025 – Feb 2026",
    summary:
      "I developed responsive web applications with React, Next.js, TypeScript, and Tailwind CSS, working with designers and backend engineers.",
    points: [
      "Built dashboards, business management interfaces, scheduling workflows, and bilingual applications.",
      "Worked on reusable components, API integrations, and maintainable frontend architecture.",
    ],
    more: { label: "See Rwafi and WorkHole", href: "#rwafi" },
  },
];

export const education = {
  school: "Cairo University, Faculty of Computers and Artificial Intelligence",
  degree: "BSc in Information Systems",
  period: "2021 – 2025",
} as const;
