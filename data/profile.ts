export const profile = {
  name: "Amna Yahia",
  /** My nickname, in both alphabets. It's on the plate under the portrait. */
  nickname: { latin: "Amona", arabic: "أمونة" },
  title: "Software Engineer",
  city: "Cairo",
  country: "Egypt",
  email: "amnayahia26@gmail.com",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/amna-yahia/" },
    { label: "GitHub", href: "https://github.com/amna-yahia" },
  ],
} as const;

/** The card on the wall, next to the frames. */
export const wallCard = {
  title: `${profile.title}, ${profile.city}`,
  text: "Frontend is my specialty. I've also built several AI platform features end to end, down to the API and database.",
  hint: "Pick a frame and step inside.",
} as const;

export const invitation = {
  question: "Have something interesting in mind?",
  answer: "Let's create something meaningful.",
  openTo: "Open to roles in Egypt, remote work and relocation.",
} as const;
