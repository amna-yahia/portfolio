export const about = {
  lead: "I'm a software engineer in Cairo, Egypt. My work spans frontend development, backend integrations, and bringing AI capabilities into existing systems.",
  /** What I'm building at the moment. */
  now: {
    label: "right now",
    text: "I'm at YOUXEL Technology, working on TORUK, the company's AI agent platform.",
  },
  paragraphs: [
    "Before this I was a frontend developer at Cultiv Bureau. At YOUXEL my work goes beyond the interface, into APIs, SDKs, AI integrations, and product engineering.",
    "AI product engineering is where I'm heading, but I don't want to limit myself to frontend or AI roles.",
  ],
} as const;

export const principles = {
  heading: "How I approach engineering",
  items: [
    {
      title: "I own the whole feature",
      body: "When I take a feature, I take the interface and the integration behind it. That is how I work on TORUK.",
    },
    {
      title: "I write code other people can change",
      body: "I split it by responsibility, one job per module. If changing one behavior means editing unrelated files, the boundaries need another look.",
    },
    {
      title: "I count ease of use as part of the job",
      body: "I don't call a feature done until someone can use it without asking how.",
    },
    {
      title: "I focus on practical AI integration",
      body: "On TORUK I work on LLM provider integrations and the SDK. I also help bring AI into YOUXEL's other products.",
    },
  ],
} as const;
