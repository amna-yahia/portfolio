# Amna Yahia's portfolio

My personal site. I'm a software engineer in Cairo, and I work on AI-powered products across the stack.

## Stack

- Next.js 15 (App Router), React 19, TypeScript in strict mode
- Hand-written CSS: one global stylesheet for tokens and shared pieces, plus a CSS Module next to each component
- Fonts through `next/font`: Shrikhand, Fraunces, Karla, Caveat

There is no UI library and no animation library. The section nav and the copy button are the only client components. Everything else renders on the server.

## Where things live

| Path | What's in it |
| --- | --- |
| `app/` | Layout, metadata, the page, the 404 page, the favicon, global styles |
| `components/sections/` | One component per section: Hero, About, Experience, Projects, Skills, Contact |
| `components/` | Header, footer, section nav, copy button, icons |
| `data/` | The content: profile, about, experience, projects, skills |
| `lib/resume.ts` | Finds the resume PDFs when the page is built |
| `public/` | The portrait. The resume PDFs go in `public/resume/` (see below) |

To change what a section says, edit the files in `data/`. Short interface text is written where it is used: section subheadings, button labels, and the "Open to roles" status are in the components, the page description and structured data are in `app/layout.tsx`, and the resume labels are in `lib/resume.ts`.

## Resume

Put the PDFs in `public/resume/` with these names:

- `Amna-Yahia-Software-Engineer.pdf` is the main download
- `Amna-Yahia-AI-Product-Engineer.pdf` is optional

A download link shows up only for a file that exists, so the site never links to a missing PDF. This repository is public, so leave the phone number and home address out of these PDFs.

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

`pnpm build` makes the production build, and `pnpm typecheck` runs the type check on its own.

## Deploy

Import the repo in [Vercel](https://vercel.com/new). It needs no configuration.
