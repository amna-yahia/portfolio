export type Project = {
  /** Used as the anchor id on the page. */
  id: string;
  name: string;
  /** Work done in a job, or work done at university. */
  kind: "professional" | "academic";
  /** Where it was built and when, shown above the name. One entry per part:
   *  the label wraps between parts, never inside one. */
  context: string[];
  /** What the product does. */
  summary: string;
  /** What I did on it. */
  work: string[];
  stack: string[];
};

export type CaseStudy = Project & {
  tagline: string;
  /** What someone using the product does with it, in order. */
  steps: string[];
  problem: string;
  /** The parts of the work that are worth a few more words. */
  challenges: { title: string; body: string }[];
};

export const featured: CaseStudy = {
  id: "toruk",
  name: "TORUK",
  tagline: "AI agent platform",
  kind: "professional",
  context: ["YOUXEL Technology", "2026 – Present"],
  steps: ["Build", "Configure", "Publish", "Integrate"],
  summary:
    "Users build and configure an AI agent, publish it through supported channels, and integrate it into an existing application with a simple code snippet.",
  problem:
    "A finished agent still has to reach the application where people will use it.",
  work: [
    "AI Functions and Squads",
    "Agent publishing and deployment workflows",
    "SDK development and snippet-based integrations",
    "Dynamic configuration workflows",
    "LLM provider integrations",
    "Vector database functionality",
    "Frontend architecture across TORUK Core, Connect, and the SDK",
    "AI-driven user experience design",
  ],
  challenges: [
    {
      title: "A snippet in someone else's application",
      body: "The integration snippet runs inside applications I don't control. Code like that can assume very little about the page around it. I contributed to the SDK's embed system and script-based integration, and to preparing it for npm publishing.",
    },
    {
      title: "Refactoring two complex modules",
      body: "I refactored the Document Store and the Vector Store into modular, maintainable components, following SOLID principles and separation of concerns.",
    },
  ],
  stack: ["React"],
};

export const projects: Project[] = [
  {
    id: "techtrax",
    name: "TechTrax",
    kind: "professional",
    context: ["Professional work", "2025"],
    summary: "A doctor management system with dashboards and scheduling.",
    work: [
      "Built an interactive dashboard with search, filtering, and server-side pagination.",
      "Built the scheduling system: availability logic, CRUD operations, and state kept in sync with React Query.",
    ],
    stack: ["React", "TypeScript", "Material-UI", "React Query"],
  },
  {
    id: "rwafi",
    name: "Rwafi",
    kind: "professional",
    context: ["Cultiv Bureau", "2025"],
    summary:
      "A business operations management system for the Saudi Arabian market, in English and Arabic.",
    work: [
      "Built the responsive frontend in both languages, including right-to-left layouts.",
      "Implemented role-based access control in the frontend, with API handling through RTK Query.",
    ],
    stack: ["React", "Tailwind CSS", "RTK Query"],
  },
  {
    id: "workhole",
    name: "WorkHole",
    kind: "professional",
    context: ["Cultiv Bureau", "2025"],
    summary:
      "A workforce management system covering attendance, leave management, and analytics.",
    work: [
      "Developed these modules and their dashboards, with a responsive UI.",
      "Applied a modular, component-based architecture.",
    ],
    stack: ["React"],
  },
  {
    id: "sitecraft",
    name: "SiteCraft",
    kind: "academic",
    context: ["Graduation project", "Cairo University", "2024 – 2025"],
    summary: "A low-code e-commerce platform for small and medium businesses.",
    work: [
      "Built customizable, responsive store templates.",
      "Implemented the dynamic configuration system.",
    ],
    stack: ["Next.js", "Tailwind CSS"],
  },
];
