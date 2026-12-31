# The Engineer's Gallery: redesign proposal

A working version of the new direction for this site. The home page is a gallery wall with six frames, and each frame opens into a full-screen room: About, Experience, Projects, Beyond frontend, Skills and Contact.

It stands on its own here and is not part of the Next.js site yet.

## Open it

```bash
node gallery-proposal/serve.mjs
```

Then go to http://localhost:3219/. It needs Node and nothing else.

## What's here

| File | What it does |
| --- | --- |
| `index.html` | The words, and the data for the lists and tables |
| `gallery.css` | The wall, the frames and the rooms |
| `gallery.js` | Hanging the frames, painting the pictures, the move into a frame and back |
| `svg/` | The frames and prints as vectors. `svg/fine/` holds sharper copies that load afterwards |

There is no animation library. The camera move uses the browser's own Web Animations.

## Still open

- The painting in Beyond frontend and the fonts load from Wikimedia and Google. The real site will host its own copies.
- The CV button waits for a new PDF.

Where the frames, prints and painting come from is in the list of works, on the bench in the gallery.
