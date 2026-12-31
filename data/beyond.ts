export const beyondIntro =
  "The interface is the side people see. This is the other side of the same work.";

export type Paper = {
  title: string;
  text: string;
  /** Which part of it is mine. */
  mine: string;
};

/** In reading order. In a wide window the thread takes every other row backwards. */
export const papers: Paper[] = [
  {
    title: "Backend",
    text: "NestJS APIs, PostgreSQL migrations and streamed answers. I wrote most of the server behind the current version of Squads.",
    mine: "Same for AI model settings and conversation versions",
  },
  {
    title: "AI engineering",
    text: "A manager agent plans the request, asks when it's vague, then splits it, hands it along or compares answers. If a part fails, the answer says so.",
    mine: "I built most of it: Squads, on TORUK",
  },
  {
    title: "SDK",
    text: "A client library and a chat widget that put an agent inside someone else's website. I'm the main contributor.",
    mine: "Published to npm",
  },
  {
    title: "Release pipeline",
    text: "It tests the SDK, publishes the exact package it tested, then checks npm to make sure that version really arrived.",
    mine: "Built end to end",
  },
  {
    title: "Integrations",
    text: "An agent can leave TORUK as a website widget, a branded app, an API endpoint or a webhook. I build those publishing workflows.",
    mine: "Mostly interface, some server",
  },
  {
    title: "Architecture",
    text: "I wrote the guide our frontend follows, and started the lint rules that keep each layer in its place.",
    mine: "Shared with the team",
  },
];
