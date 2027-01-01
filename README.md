# Amna Yahia | Software Engineer

The source code of my portfolio, live at **https://amna-yahia.vercel.app**

![The home page: an olive gallery wall with six framed pictures. The largest is a leopard in a gold frame.](app/opengraph-image.jpg)

I'm a software engineer in Cairo. Frontend is my specialty, and I've also built several AI platform features end to end, down to the API and the database.

This site presents my work as a gallery. Six frames hang on one wall, each for a different part of it. You step into a frame to read that part, and step back out to the wall.

[LinkedIn](https://www.linkedin.com/in/amna-yahia/) · [Resume (PDF)](https://amna-yahia.vercel.app/resume/Amna-Yahia-Software-Engineer.pdf) · [amnayahia26@gmail.com](mailto:amnayahia26@gmail.com)

## Tech stack

| Area | Used here |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript in strict mode |
| Styling | CSS Modules, plus one small global stylesheet for colors and shared values |
| Motion | The browser's Web Animations API and CSS transitions |
| Pictures | SVG drawings, AVIF prints made with sharp, canvas |
| Tests | Node's built-in test runner |
| Hosting | Vercel |

There is no UI library and no animation library.

## How it works

- **Every room is a real page.** It has its own address, like `/projects`, and is turned into HTML when the site is built, so you can read it without JavaScript. Only two of the three stories in About me need it.
- **One camera does all the walking.** It changes nothing but `transform` and `opacity`. Escape, Back and Forward turn it around, even halfway.
- **The drawings are heavy, the pages aren't.** The frames and animal prints are SVG files with thousands of shapes. Browsers get finished AVIF prints of them in the size they need, painted onto canvases that only have to be moved.
- **A walk starts right away.** On a computer, the room behind a frame is painted while the pointer rests on it. In the background the site only downloads pictures.
- **It works without a mouse and without motion.** You can reach everything with the keyboard, and the focus returns to the frame you came from. If your system asks for less motion, rooms fade in and nothing flies.

## Performance

Measured on the live site on January 1, 2027, with Lighthouse 13.9. Each number is the median of three to five runs. The phone is the one Lighthouse simulates, on a slow 4G connection.

| | Desktop | Phone |
| --- | --- | --- |
| Performance score, first visit | 98 | 97 |
| Performance score, repeat visit | 100 | 100 |
| Largest Contentful Paint, first visit | 0.65 s | 1.42 s |
| Total Blocking Time, first visit | 0 ms | 16 ms |
| Cumulative Layout Shift, first visit | 0 | 0 |

## Getting started

You need Node.js 22.18 or newer and pnpm 10.

```bash
git clone https://github.com/amna-yahia/portfolio.git
cd portfolio
pnpm install
pnpm dev
```

Then open http://localhost:3000. There is nothing to configure.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server |
| `pnpm build` | Makes the production build |
| `pnpm start` | Serves the production build |
| `pnpm typecheck` | Checks the types |
| `pnpm test` | Tests the calculations behind the camera and the thread in Beyond frontend, and checks that no print is missing |

## Project structure

| Path | What's in it |
| --- | --- |
| `app/` | Layout, metadata, the page for the wall and its rooms, the 404 page, sitemap, global styles |
| `components/gallery/` | The wall, the frames, and what every room shares |
| `components/rooms/` | One component per room, and the parts only that room needs |
| `data/` | The content: rooms, profile, about, experience, projects, beyond frontend and skills |
| `lib/stage/` | The camera: where it goes, how it moves, and when things are painted |
| `lib/lights.ts` | The opening on a first visit |
| `public/art/` | The drawings. `fine/` has more detailed versions, and `prints/` has what the browser gets |
| `scripts/make-prints.mjs` | Makes everything in `public/art/prints/` |

## Updating the site

- **Text:** what a room says is in its file in `data/`.
- **Resume:** replace `public/resume/Amna-Yahia-Software-Engineer.pdf`. If the file isn't there, the link isn't either. This repository is public, so the PDF has no phone number and no home address.
- **A drawing:** change its SVG file in `public/art/`, then run `node scripts/make-prints.mjs` with its name from `data/drawings.ts`, like `leopard`. The prints of the four carved frames are made from the files in `public/art/fine/`, so change those too.

Vercel builds every push to `main` and puts it live.

## Art and credits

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

The museum pieces and the painting are in the public domain. The photos are under the Unsplash license. The prints of the painting are made from the [full-size photo at Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cornelius_Norbertus_Gijsbrechts_-_Trompe_l%27oeil._The_Reverse_of_a_Framed_Painting_-_Google_Art_Project.jpg).

The fonts are Gloock, Jost, Tilt Neon and Aref Ruqaa, loaded with `next/font`.
