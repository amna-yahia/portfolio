export const profile = {
  name: "Amna Yahia",
  firstName: "Amna",
  lastName: "Yahia",
  title: "Software Engineer",
  /** What the title is backed by. Shown under it in the hero. */
  focus: [
    "AI-powered products",
    "Full-stack development",
    "Software architecture",
  ],
  location: "Cairo, Egypt",
  intro:
    "I build software products with a focus on AI integration, scalable architecture, and intuitive user experiences.",
  email: "amnayahia26@gmail.com",
  links: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/amna-yahia/",
      handle: "in/amna-yahia",
    },
    {
      label: "GitHub",
      href: "https://github.com/amna-yahia",
      handle: "amna-yahia",
    },
  ],
} as const;

export const contact = {
  lead: "I'm open to software engineering roles in Egypt, remote work, and relocation abroad.",
  body: "Send me an email, or find me on LinkedIn and GitHub.",
} as const;
