export type SkillGroup = { name: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    name: "Frontend",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS",
      "Tailwind CSS",
      "Material UI",
      "SolidJS",
      "right-to-left layouts",
    ],
  },
  {
    name: "Backend",
    items: [
      "Node.js",
      "NestJS",
      "Express.js",
      "Python",
      "FastAPI",
      "REST APIs",
      "streaming (SSE)",
      "authentication",
    ],
  },
  {
    name: "AI engineering",
    items: [
      "AI agents",
      "multi-agent workflows",
      "LLM features",
      "agent publishing",
      "document search interfaces (RAG)",
      "MCP",
      "SDK development",
    ],
  },
  {
    name: "Data",
    items: ["SQL", "PostgreSQL", "TypeORM", "database migrations", "MongoDB"],
  },
  {
    name: "State",
    items: ["React Query", "RTK Query", "Redux Toolkit"],
  },
  {
    name: "Practice",
    items: [
      "SOLID",
      "OOP",
      "design patterns",
      "modular architecture",
      "automated tests (Vitest, Jest)",
      "release pipelines",
      "Git",
      "Agile and Scrum",
    ],
  },
  { name: "AI tools", items: ["Claude", "Cursor", "ChatGPT"] },
];
