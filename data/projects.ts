export const projectsIntro =
  "One platform I work on every day, three business products I helped build, and the store builder I graduated with.";

export const toruk = {
  name: "TORUK",
  /** The label next to the work, like in a museum. */
  label: [
    {
      term: "AI agent platform",
      detail: "YOUXEL Technology, February 2026 to today",
    },
    { term: "My role", detail: "Software Engineer, on a team" },
    {
      term: "Medium",
      detail:
        "React, Material UI and Redux Toolkit. TypeScript, NestJS, TypeORM and PostgreSQL. SolidJS in the SDK.",
    },
  ],
  summary:
    "TORUK is a platform for building AI agents and putting them into the websites and tools people already use.",
  text: "Several of my features go from the interface through to the API and the database. The largest of those is Squads, where several agents answer one request together. I moved the coordination from the browser to the server, so a long request can finish in the background and a dropped connection doesn't lose the answer.",
} as const;

/**
 * The layers of the product, from what people see to how it reaches them.
 * On a phone they're named in the middle of a sentence.
 */
export const layers = [
  { id: "interface", label: "Interface", inSentence: "interface" },
  { id: "api", label: "API", inSentence: "API" },
  { id: "database", label: "Database", inSentence: "database" },
  { id: "ai", label: "AI", inSentence: "AI" },
  { id: "sdk", label: "SDK", inSentence: "SDK" },
  { id: "release", label: "Release", inSentence: "release" },
] as const;

export type Layer = (typeof layers)[number]["id"];

/** "most": most of that layer is my work. "part": I wrote a smaller part. */
export type Share = "most" | "part";

export const shares: { id: Share; lead: string }[] = [
  { id: "most", lead: "Mostly mine:" },
  { id: "part", lead: "Partly mine:" },
];

export const featuresIntro = {
  title: "What I built, and in which layer",
  legend:
    "A full spot: most of that layer is my work. A broken one: I wrote a smaller part, and teammates wrote the rest.",
};

export type Feature = {
  name: string;
  text: string;
  mine: Partial<Record<Layer, Share>>;
};

export const features: Feature[] = [
  {
    name: "Squads",
    text: "Several agents answer one request together",
    mine: { interface: "most", api: "most", database: "most", ai: "most" },
  },
  {
    name: "AI model settings",
    text: "Which model powers each built-in feature",
    mine: { interface: "most", api: "most", database: "most", ai: "most" },
  },
  {
    name: "Conversation versions",
    text: "Edit a message, keep every version of the answer",
    mine: { interface: "most", api: "most", database: "most", sdk: "most" },
  },
  {
    name: "SDK and chat widget",
    text: "An agent inside someone else's website",
    mine: { interface: "most", sdk: "most", release: "most" },
  },
  {
    name: "Publishing an agent",
    text: "As a website widget, a branded app, an API endpoint or a webhook",
    mine: { interface: "most", api: "part" },
  },
  {
    name: "AI Functions",
    text: "Write, test and version code an agent can call",
    mine: { interface: "most" },
  },
  {
    name: "Knowledge",
    text: "Choosing documents, splitting them, picking where they are stored and testing the search",
    mine: { interface: "most" },
  },
  {
    name: "App configurations",
    text: "What an AI app needs to know, and when each value is set",
    mine: { interface: "most", api: "part", sdk: "part" },
  },
  {
    name: "Invitations and member access",
    text: "Inviting many people at once, and what each member can open",
    mine: { interface: "most", api: "part", database: "part" },
  },
];

/** The small pictures beside the projects. */
export type StillName = "suitcase" | "coffee-pot" | "stethoscope" | "shop";

export type Project = {
  name: string;
  context: string;
  text: string;
  medium: string;
  still: { name: StillName; alt: string };
};

export const projects: Project[] = [
  {
    name: "WorkHole",
    context: "Workforce management. Cultiv Bureau, 2025 to 2026",
    text: "Leave requests go to a team lead and HR for approval. I worked on the leave screens in Arabic and English, covering requests, balances and approvals, and on asset management.",
    medium: "Frontend. React, Redux Toolkit, React Query, Tailwind CSS",
    still: {
      name: "suitcase",
      alt: "A cowhide suitcase wearing an office tie. The tie pin is a check mark.",
    },
  },
  {
    name: "Rwafi",
    context: "Business operations for the Saudi market. Cultiv Bureau, 2025",
    text: "I built the responsive frontend in Arabic and English, with right-to-left layouts and role-based access.",
    medium: "Frontend. React, RTK Query, Tailwind CSS",
    still: {
      name: "coffee-pot",
      alt: "A leopard coffee pot with two spouts. It fills a cup marked A and a cup marked ع.",
    },
  },
  {
    name: "TechTrax",
    context: "Doctor management. Professional work, 2025",
    text: "I built the scheduling system and its availability logic, and a dashboard with search, filters and server-side pagination.",
    medium: "Frontend. React, TypeScript, Material UI, React Query",
    still: {
      name: "stethoscope",
      alt: "A snake that is also a stethoscope, curled around a watch.",
    },
  },
  {
    name: "SiteCraft",
    context: "Graduation project. Cairo University, 2024 to 2025",
    text: "A low-code store builder for small and medium businesses. I built the store templates and the configuration system that lets an owner change them.",
    medium: "Next.js, Tailwind CSS",
    still: {
      name: "shop",
      alt: "A small shop. Its zebra awning wears the tassel of a graduation cap.",
    },
  },
];
