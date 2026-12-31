/** Three prints, three short stories. The first one is the page you see when you walk in. */

export type PrintName = "leopard" | "snake" | "zebra";

export type Story = {
  print: PrintName;
  /** For people who can't see the button. */
  label: string;
  heading: string[];
  text: string;
};

export const storiesHint = "Three buttons. Press one.";

export const stories: Story[] = [
  {
    print: "leopard",
    label: "Leopard",
    heading: ["Main character.", "Also your software\u00a0engineer."],
    text: "I'm Amna, from Cairo. I started with interfaces and didn't stop there. At YOUXEL I've taken several features of TORUK, an AI agent platform, down to the API, the database and the AI behind them.",
  },
  {
    print: "snake",
    label: "Snake",
    heading: ["I was never going to have a beige website."],
    text: "Leopard print over minimalism. Golden hour over ring lights. A pool within reach, and a playlist that does what it should.",
  },
  {
    print: "zebra",
    label: "Zebra",
    heading: ["Some things are black and white."],
    text: "One module, one job. If changing one behavior means editing unrelated files, the boundaries need another look. And if you have to ask how a feature works, I'm not done with it.",
  },
];
