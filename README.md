# Amna Yahia's portfolio

![An olive wall with six framed pictures. The largest is a leopard in a gold frame.](app/opengraph-image.jpg)

My personal site, built as a gallery: one olive wall with six frames. You step into a frame to read that part, and step back out to the wall.

**Live at https://amna-yahia.vercel.app**

## Stack

- Next.js 15 (App Router), React 19, TypeScript in strict mode
- A CSS Module next to each component, plus one small global stylesheet for colors and shared values
- Fonts through `next/font`: Gloock, Jost, Tilt Neon and Aref Ruqaa

There is no UI library and no animation library. The camera uses the browser's own Web Animations API.

## How it works

- Every room is a page with its own address, like `/projects`. The wall and the rooms are rendered on the server, so you can read every room without JavaScript. Only two of the three stories in About me need it.
- When you pick a frame, the camera moves into it while the address changes. Escape, back and forward turn it around, even halfway.
- The frames and animal prints are SVG files with thousands of shapes, too many for a browser to draw quickly. So it gets finished AVIF prints of them, in the size it needs. Each one is painted onto a canvas once, and after that it only moves.
- If your system asks for less motion, rooms fade in and nothing flies.

## Where things live

| Path | What's in it |
| --- | --- |
| `app/` | Layout, metadata, the rooms' pages, the 404 page, sitemap, icon, global styles |
| `components/gallery/` | The wall, the frames, and what every room shares |
| `components/rooms/` | One component per room, and the parts only that room needs |
| `data/` | The content: rooms, profile, about, experience, projects, beyond frontend, skills. `drawings.ts` lists the frames and prints |
| `lib/stage/` | The camera: where it goes, how it moves, and when things are painted |
| `lib/lights.ts` | The opening, the first time you visit |
| `lib/lacing.ts` | How one thread runs through all the papers in Beyond frontend |
| `lib/stripes.ts`, `lib/swatch.ts` | The zebra stripes in Skills and the cloth in About me, drawn in the browser |
| `lib/resume.ts` | Finds the resume when the pages are built |
| `public/art/` | The drawings: frames, animal prints and shadows. `fine/` has more detailed versions, and `prints/` has what the browser gets |
| `scripts/make-prints.mjs` | Makes everything in `public/art/prints/` |
| `public/resume/` | The resume |

To change what a room says, edit its file in `data/`.

## Art

The frames and prints are redrawn as vectors and recolored to fit the wall. The portrait and the painting are not.

| Where | Frame | Picture |
| --- | --- | --- |
| About me | Carved oak oval, about 1690. Rijksmuseum, BK-NM-9189 | My portrait. The leopard behind it is drawn from a photo by Erik Mclean |
| Experience | Gilded limewood, about 1660. Rijksmuseum, SK-L-7057 | *Olea europæa*, after Pierre-Joseph Redouté, early 1800s. New York Public Library |
| Projects | Gilded frame with a shell crest, about 1750. Rijksmuseum, BK-16077-A | Leopard, drawn from a photo by Evija Martina |
| Beyond frontend | None. The python strap is drawn from a photo by David Clode | Cornelius Gijsbrechts, *The Reverse of a Framed Painting*, 1668 to 1672. SMK, Copenhagen |
| Skills | Carved and gilded limewood, about 1655. Rijksmuseum, SK-L-4009 | Zebra, drawn from a photo by Timothy Abraham |
| Contact | Drawn for this site | Lettering and velvet, drawn for this site |
| The bench | | Cowhide, drawn from a photo by Wolfgang Hasselmann |

The museum pieces are in the public domain, the photos are under the Unsplash license.

The painting is in the public domain too. The prints of it are made from the [full-size photo at Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cornelius_Norbertus_Gijsbrechts_-_Trompe_l%27oeil._The_Reverse_of_a_Framed_Painting_-_Google_Art_Project.jpg).

After changing a drawing, run `node scripts/make-prints.mjs` with its name from `data/drawings.ts`, like `leopard`. Without a name it makes the prints that are missing. The prints of the four carved frames are made from the drawings in `fine/`, so change those too.

## Resume

The download in Contact is `public/resume/Amna-Yahia-Software-Engineer.pdf`. To update it, replace that file. If it isn't there, the link isn't either.

This repository is public, so the PDF has no phone number and no home address.

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

`pnpm build` makes the production build, `pnpm typecheck` runs the type check on its own, and `pnpm test` checks the sums behind the camera and the thread, and that no print is missing.

## Deploy

Vercel builds every push to `main` and puts it live at https://amna-yahia.vercel.app. It needs no configuration.
