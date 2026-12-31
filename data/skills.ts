type SkillGroup = {
  name: string;
  items: string[];
  /** A qualifier shown after the list, for things I know less well. */
  note?: string;
};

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
      "Material-UI",
    ],
  },
  {
    name: "Backend",
    items: [
      "Node.js",
      "Express.js",
      "NestJS",
      "Python",
      "FastAPI",
      "REST APIs",
      "Authentication",
    ],
  },
  {
    name: "AI engineering",
    items: [
      "LLM integrations",
      "AI agents",
      "RAG",
      "MCP",
      "Embeddings",
      "Streaming",
      "Vector databases",
      "Agent publishing",
      "SDK development",
    ],
  },
  {
    name: "Data",
    items: ["SQL", "MongoDB"],
    note: "Familiar with PostgreSQL through TORUK's stack.",
  },
  {
    name: "State management",
    items: ["React Query", "RTK Query"],
  },
  {
    name: "Engineering practices",
    items: [
      "SOLID",
      "OOP",
      "Design patterns",
      "Modular architecture",
      "Debugging",
      "Git",
      "Agile",
      "Scrum",
    ],
  },
  {
    name: "AI development tools",
    items: ["Cursor", "Claude", "ChatGPT"],
  },
];
