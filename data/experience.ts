export type Stop = {
  place: string;
  role: string;
  period: string;
  text: string;
  points?: string[];
  /** The olives on the branch ripen over time: the newest one is the darkest. */
  olive: "ripe" | "turning" | "green";
};

/** Newest first. */
export const experience: Stop[] = [
  {
    place: "YOUXEL Technology",
    role: "Software Engineer",
    period: "February 2026 to today",
    text: "I work on TORUK, a platform for building AI agents and putting them inside existing products.",
    points: [
      "Built most of today's Squads, the multi-agent feature, from server to interface.",
      "Built most of the AI model settings, from the database and API to the interface.",
      "Main contributor to the SDK. I also built the pipeline that publishes it to npm.",
      "Wrote the architecture guide our frontend follows.",
    ],
    olive: "ripe",
  },
  {
    place: "Cultiv Bureau",
    role: "Frontend Developer",
    period: "July 2025 to February 2026",
    text: "With React and Next.js I built dashboards, scheduling and business tools in Arabic and English, together with designers and backend engineers.",
    olive: "turning",
  },
  {
    place: "Cairo University",
    role: "BSc in Information Systems",
    period: "2021 to 2025",
    text: "Faculty of Computers and Artificial Intelligence. My graduation project was SiteCraft, a low-code store builder.",
    olive: "green",
  },
];
