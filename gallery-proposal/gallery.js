/* The Engineer's Gallery: working proposal. Plain browser APIs, no animation library. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Every frame: where its middle hangs (wall units), its size, and three measured boxes:
   the outline, the opening the picture sits in, and the part of the opening no carving reaches into. */
/* x, y, w is the hang on a 16:10 window. tall is the same three numbers on a square one, and share is how much of any further height it takes */
const PIECES = [
  { id: 'about', title: 'About me', line: 'Who I am, on leopard', x: 12.9, y: 15.6, w: 20, tall: [14.5, 18.5, 25], share: .3, tilt: 6, swing: -.9, oval: true, fine: true,
    box: [1257, 1551], open: [.2325, .2081, .7623, .8059], safe: [.2794, .2475, .7113, .7569] },
  { id: 'experience', title: 'Experience', line: 'Two jobs, one degree', x: 28.9, y: 34, w: 13.8, tall: [28.4, 49.5, 14.8], share: .55, tilt: 8, swing: .5, fine: true,
    box: [1347, 1613], open: [.1081, .0884, .8977, .9137], safe: [.1177, .0908, .8933, .9093] },
  { id: 'projects', title: 'Projects', line: 'Five products I worked on', x: 51.8, y: 5.4, w: 29.6, tall: [54.4, 11, 36.5], share: .3, tilt: 3.5, swing: 0, aim: 1, fine: true,
    box: [1286, 1985], open: [.1002, .1677, .8897, .8987], safe: [.1259, .201, .8687, .8695] },
  { id: 'beyond-frontend', title: 'Beyond frontend', line: 'APIs, data, AI and releases', x: 81.6, y: 18, w: 21.6, tall: [85.5, 22, 23.6], share: .3, tilt: 3, swing: 1.6, bare: true,
    box: [4405, 3396], open: [0, 0, 1, 1], safe: [0, 0, 1, 1] },
  { id: 'skills', title: 'Skills', line: 'What I work with', x: 75.4, y: 39, w: 12.8, tall: [80.3, 45.5, 13.8], share: .5, tilt: 4, swing: -.4, fine: true,
    box: [1382, 1571], open: [.1714, .1463, .8326, .8652], safe: [.1714, .1463, .8319, .8645] },
  { id: 'contact', title: 'Contact', line: 'Write to me', x: 90, y: 39.6, w: 10.8, tall: [91.6, 69, 11.8], share: .6, tilt: 9, swing: .8,
    box: [1086, 1331], open: [.2224, .1694, .7785, .8246], safe: [.2224, .1694, .7785, .8246] },
];
const BY = Object.fromEntries(PIECES.map(p => [p.id, p]));
const HOME = 'Amna Yahia | Software Engineer';

/* Where each picture comes to rest once you are through the frame. g has the window (vw, vh) and the picture's size (w, h)
   and middle (ax, ay) at full zoom. k is how far it steps back, so the picture sits deeper than its frame, like a real window. */
const upright = matchMedia('(max-width: 639px), (max-width: 759px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 1/1)'); // rooms put the picture above the words
const small = matchMedia('(max-width: 639px), (max-width: 759px) and (max-aspect-ratio: 4/3), (max-aspect-ratio: 17/20)'); // phones and upright tablets have their own hang, and less memory
const roomy = matchMedia('(min-width: 1000px) and (aspect-ratio > 1/1)'); // enough room to write on the painting itself
const wide = () => !upright.matches;
const CANVAS = { x: .191, y: .248, w: .622, h: .508, beam: .8444 }; // the bare canvas between its wooden bars, measured on the painting
const REST = {
  projects: g => { // the leopard is 1.19 pictures wide, starts at -.04 and stands on the bottom edge
    const beside = g.vw > g.vh, square = !beside && g.vw > g.vh * .85, floor = g.ay + g.h / 2; // in a square window it looks out from the right, below the title
    const tall = beside ? Math.min(floor - g.vh * .07, g.vw * .66) : square ? g.vw * .92 : floor - g.vh * .3, k = tall / (1.2596 * g.w), left = beside ? g.vw * 1.035 - tall * .9447 : square ? g.vw * .48 - tall * .197 : g.vw / 2 - tall * .47;
    return { k, x: left + .54 * k * g.w, y: floor - k * g.h / 2 };
  },
  experience: g => { const beside = !small.matches, tall = beside ? g.vh * .95 : g.vh * .4, k = Math.min(tall / (1.158 * g.w), .43 * g.vw / (.87 * g.w) * (beside ? 1 : 2)); return { k, x: g.vw * (beside ? .232 : .52), y: beside ? g.vh / 2 + (g.h / 2 - .045 * g.h - .579 * g.w) * k : g.vh * .07 + k * g.h * .5 }; },
  about: g => { const tall = wide() ? Math.min(g.vh * .76, g.vw * .46) : g.vh * (g.vh < 700 ? .3 : .335), k = tall / (.79 * g.h); return { k, x: g.vw * (wide() ? .255 : .5), y: wide() ? g.vh * .485 : g.vh * .092 + tall / 2 }; },
  'beyond-frontend': g => { // near enough to write on the canvas. The wood stays in view, and the painting always covers the window
    const cw = CANVAS.w * g.w, ch = CANVAS.h * g.h, top = 88;
    if (!roomy.matches) { const k = Math.max(g.vw / (cw * .82), g.vh / ch) * 1.05; return { k, x: (g.vw > 600 ? g.vw * .9 : g.vw + 12) - (CANVAS.x + CANVAS.w - .5) * k * g.w, y: g.vh / 2 - (CANVAS.y + CANVAS.h / 2 - .5) * k * g.h }; }
    const k = Math.max(1, 1000 / cw, 600 / ch, (g.vh - top) / ((1 - CANVAS.y) * g.h), Math.min((g.vh - top - 20) / ((CANVAS.beam - CANVAS.y) * g.h), .8 * g.vw / cw));
    const free = g.vw / 2 + CANVAS.w / 2 * k * g.w < g.vw - 215, from = free ? Math.max(16, Math.min(top, g.vh - 16 - (CANVAS.beam - CANVAS.y) * k * g.h)) : top; // move up to show the lower bar, unless the plan is in the way
    return { k, x: g.vw / 2 - (CANVAS.x + CANVAS.w / 2 - .5) * k * g.w, y: from + (.5 - CANVAS.y) * k * g.h };
  },
  skills: g => wide() ? { k: 1.2, x: g.vw / 2 + (g.w * 1.2 - g.vw) / 2, y: g.ay + g.vh * .2 } : { k: 1, x: g.ax, y: g.ay - g.vh * .1 },
};
const restOf = (id, g, rolled = 0) => { const r = REST[id] ? REST[id](g) : { k: 1, x: g.ax, y: g.ay }; return { k: r.k, tx: (r.x - g.ax) / g.w * 100, ty: (r.y - rolled - g.ay) / g.h * 100 }; };
const artAt = (r, e) => { const k = Math.pow(r.k, e), f = Math.abs(r.k - 1) < .001 ? e : (k - 1) / (r.k - 1); return `translate(${r.tx * f}%,${r.ty * f}%) scale(${k})`; };

/* ---------- painting ----------
   Every frame and print is an SVG. The browser paints each one once, with more dots than your screen can show, and from then
   on only moves it. Painting a few thousand curves again for every step of a zoom is what makes a zoom stutter. */
const print = (name, role = '', more = '') => `<canvas class="print ${role}" data-src="svg/${name}.svg" ${more} aria-hidden="true"></canvas>`;
const masters = new Map();
function master(src) {
  if (!masters.has(src)) { const i = new Image(); i.src = src; masters.set(src, i.decode().then(() => i, e => { masters.delete(src); throw e; })); } // a failed file may be tried again later
  return masters.get(src);
}
async function paint(canvas, across, down, dots, most = 2600) { // across and down: how large it is shown, in CSS pixels
  const img = await master(canvas.dataset.src).catch(() => null);
  if (!img || !across) return;
  const turned = upright.matches && canvas.matches('.mat'), key = canvas.dataset.src + turned; // an upright window gets the leopard turned a quarter: more of the skin fits in it
  const [W, H] = turned ? [img.naturalHeight, img.naturalWidth] : [img.naturalWidth, img.naturalHeight], shown = getComputedStyle(canvas).objectFit === 'cover' ? Math.max(across / W, down / H) : across / W;
  const s = Math.min(shown * dots, most / Math.max(W, H)), w = Math.round(W * s), h = Math.round(H * s);
  if (canvas.painted === key && Math.abs(canvas.width / w - 1) < .08) return; // near enough after a small resize
  const pen = canvas.getContext('2d'); canvas.width = w; canvas.height = h; canvas.painted = key;
  if (turned) { pen.translate(w, 0); pen.rotate(Math.PI / 2); pen.drawImage(img, 0, 0, h, w); } else pen.drawImage(img, 0, 0, w, h);
  await createImageBitmap(canvas).then(b => b.close(), () => { }); // makes the browser do the painting now, not the first time it is needed
}

/* ---------- hang the frames ---------- */
const hang = $('#hang'), plan = $('#plan');
const pct = n => (n * 100).toFixed(3) + '%';
PIECES.forEach((p, i) => {
  const [W, H] = p.box, [a, b, c, d] = p.open, art = $('#art-' + p.id).innerHTML, mat = p.oval ? print('mat', 'mat') : '', tuck = p.bare ? 0 : p.oval ? .014 : .008;
  const li = document.createElement('li');
  li.className = 'piece' + (p.oval ? ' is-oval' : '') + (p.bare ? ' is-bare' : '');
  li.id = 'piece-' + p.id;
  li.style.cssText = `--cx:${p.x};--y:${p.y};--w:${p.w};--dx:${(p.tall[0] - p.x).toFixed(2)};--dy:${(p.tall[1] - p.y).toFixed(2)};--dw:${(p.tall[2] - p.w).toFixed(2)};--ds:${p.share};--ratio:${W}/${H};--i:${i};--tilt:${p.tilt};--swing:${p.swing}deg;--mx:${pct((p.safe[0] + p.safe[2]) / 2)};--my:${pct((p.safe[1] + p.safe[3]) / 2)};--pad:${pct(.12)};--pad-y:${pct(.12 * W / H)}`;
  const cast = k => `<img class="cast ${k}" alt="" src="svg/frame-${p.id}-shadow.webp">`;
  const lip = .062, box = t => `left:${pct(a - t)};top:${pct(b - t * W / H)};width:${pct(c - a + t * 2)};height:${pct(d - b + t * 2 * W / H)}`;
  li.innerHTML = `<a class="frame" href="#/${p.id}"><span class="hanging" aria-hidden="true">${p.bare ? '' : `${cast('far')}<span class="lip" style="${box(lip)}"></span>`}
      <span class="opening" style="left:${pct(a - tuck)};top:${pct(b - tuck)};width:${pct(c - a + tuck * 2)};height:${pct(d - b + tuck * 2)}">${mat}${art}</span>
      ${p.bare ? `<span class="strap">${print('scales')}</span>` : cast('near') + print('frame-' + p.id, 'moulding', p.fine ? `data-fine="svg/fine/frame-${p.id}.svg"` : '')}
    </span><span class="plaque">${p.title}<span class="vh">. </span><span class="more">${p.line}</span></span></a>`;
  hang.append(li);
  $('#room-' + p.id + ' .picture').innerHTML = (p.oval ? print(small.matches ? 'mat' : 'fine/mat', 'mat') : '') + art;
  const m = document.createElement('li');
  m.innerHTML = `<a href="#/${p.id}" data-id="${p.id}" aria-label="${p.title}" class="${p.oval ? 'is-oval' : ''}" style="--cx:${p.x};--y:${p.y};--w:${p.w};--ratio:${W}/${H}"><span aria-hidden="true">${p.title}</span></a>`;
  plan.append(m);
});

/* the way on, at the end of each room */
PIECES.forEach((p, i) => {
  if (p.id === 'about') return; // one screen, so the way back never leaves it
  const next = PIECES[i + 1], foot = document.createElement('nav');
  foot.className = 'foot'; foot.setAttribute('aria-label', 'Where to next');
  foot.innerHTML = `<a href="#/">Back to the gallery</a>${next ? `<a href="#/${next.id}">Next: ${next.title}</a>` : ''}`;
  const last = $('#room-' + p.id + ' .velvet'); last ? last.before(foot) : ($('#room-' + p.id + ' [data-end]') || $('#room-' + p.id + ' .scroll')).append(foot);
});

/* ---------- the frame answers the pointer ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (matchMedia('(hover: hover)').matches) $$('.frame').forEach(a => {
  a.addEventListener('pointermove', e => {
    const r = a.getBoundingClientRect();
    a.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); a.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  a.addEventListener('pointerleave', () => { a.style.removeProperty('--px'); a.style.removeProperty('--py'); });
});

/* ---------- entering and leaving ----------
   One camera moves. It carries the wall and, tucked into the opening of the frame you picked, the room at 1/S of its size.
   Entering and leaving are the same film, played forwards or backwards, so Back works even half way through. */
const camera = $('#camera'), wall = $('#wall'), layer = $('#layer'), body = document.body, root = document.documentElement, works = $('#works');
const TRIP = 1350, HOMEWARD = -1.25;
let here = null;    // the room we are in, on the way to, or coming back from
let flight = null;  // the film that is playing: { id, g, film, forwards }
let turn = 0;       // goes up whenever a newer request takes over
let fade = null;    // with reduced motion there is no camera, only this

const wait = ms => new Promise(r => setTimeout(r, ms));
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
const stopped = () => new Promise(r => { // the wall has come to a stop. A camera that starts earlier would aim at the wrong place
  const from = performance.now(); let last, quiet = 0;
  const look = () => { const t = performance.now() - from; quiet = wall.scrollTop === last ? quiet + 1 : 0; last = wall.scrollTop; t > 900 || (t > 120 && quiet > 3) ? r() : requestAnimationFrame(look); };
  look();
});
const pieceOf = id => $('#piece-' + id), roomOf = id => $('#room-' + id);
const wallScrolls = () => getComputedStyle(wall).overflowY === 'auto'; // phones, upright tablets and very low windows

function measure(id) {
  const p = BY[id], piece = pieceOf(id), was = camera.style.transform;
  piece.getAnimations().forEach(a => a.animationName && a.finish()); // no measuring while it is still being hung
  camera.style.transform = 'none'; piece.classList.add('is-measured');
  const r = $('.hanging', piece).getBoundingClientRect(), q = $('.opening', piece).getBoundingClientRect();
  piece.classList.remove('is-measured'); camera.style.transform = was;
  const [a, b, c, d] = p.safe, vw = innerWidth, vh = innerHeight;
  const S = Math.max(vw / ((c - a) * r.width), vh / ((d - b) * r.height), p.oval ? Math.hypot(vw / q.width, vh / q.height) : 0) * 1.02;
  const tall = (d - b) * r.height, cx = r.left + (a + c) / 2 * r.width;
  const cy = r.top + b * r.height + vh / S / 2 + (tall - vh / S) * (p.aim ?? .5); // aim: which part of a tall picture to walk towards
  const g = { S, vw, vh, cx, cy, w: q.width * S, h: q.height * S, ax: vw / 2 + (q.left + q.width / 2 - cx) * S, ay: vh / 2 + (q.top + q.height / 2 - cy) * S };
  g.rest = restOf(id, g);
  if (p.oval) { const [W, H] = upright.matches ? [1.03 * g.w, 1.545 * g.w] : [1.545 * g.h, 1.03 * g.h]; g.mat = { W, H, k: Math.max(vw / W, vh / H) * 1.03, tx: (vw / 2 - g.ax) / W * 100, ty: (vh / 2 - g.ay) / H * 100 }; } // the leopard zooms out until it just covers the window
  return g;
}

/* e runs from 0 (on the wall) to 1 (inside). Zooming by equal ratios is what feels like an even speed. */
const at = (g, e) => {
  const s = Math.pow(g.S, e), k = (s - 1) / (g.S - 1);
  return `translate(${(g.vw / 2 - g.S * g.cx) * k}px,${(g.vh / 2 - g.S * g.cy) * k}px) scale(${s})`;
};
function matAt(g, e) { // the leopard shrinks on the way in, but it always reaches the edges of the opening you can still see
  const { W, H, k, tx, ty } = g.mat, s = Math.pow(g.S, e), go = (s - 1) / (g.S - 1), z = Math.pow(k, e), f = Math.abs(k - 1) < .001 ? e : (z - 1) / (k - 1);
  const reach = (view, target, middle, opening, size, shift) => { // one direction, in full-zoom pixels from the middle of the opening
    const edge = x => ((x - (view / 2 - g.S * target) * go) / s - target) * g.S + view / 2 - middle, from = Math.max(edge(0), -opening / 2), to = Math.min(edge(view), opening / 2), off = shift * f / 100 * size;
    return 2 * Math.max(to - off, off - from) / size;
  };
  return `translate(${tx * f}%,${ty * f}%) scale(${Math.max(z, 1.02 * Math.max(reach(g.vw, g.cx, g.ax, g.w, W, tx), reach(g.vh, g.cy, g.ay, g.h, H, ty)))})`;
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const STEPS = Array.from({ length: 37 }, (_, i) => ease(i / 36));
const play = (el, keys) => el.animate(keys, { duration: TRIP, easing: 'linear', fill: 'both' });

function nearFilm(id, g) { // the wall is already painted, so it starts moving on the very next frame
  const moulding = $('.moulding', pieceOf(id)), mat = g.mat && $('.mat', pieceOf(id)); // the moulding opens up a little more than the wall does, because it is nearer to you
  return [
    play(camera, STEPS.map(e => ({ transform: at(g, e) }))),
    play($('.opening .art', pieceOf(id)), STEPS.map(e => ({ transform: artAt(g.rest, e) }))),
    ...moulding ? [play(moulding, STEPS.map(e => ({ transform: `scale(${1 + .16 * e})` })))] : [],
    ...mat ? [play(mat, STEPS.map(e => ({ transform: matAt(g, e) })))] : [],
  ];
}
function farFilm(id, g) { // the room: the browser can draw it while the camera is on its way, nobody sees it before .52
  return [
    play(layer, [{ opacity: 0, offset: 0 }, { opacity: 0, offset: .52 }, { opacity: 1, offset: .8 }, { opacity: 1, offset: 1 }]),
    play($('.picture .art', roomOf(id)), STEPS.map(e => ({ transform: artAt(g.rest, e) }))),
    ...g.mat ? [play($('.picture .mat', roomOf(id)), STEPS.map(e => ({ transform: matAt(g, e) })))] : [],
  ];
}

function place(id, g) { // --a..: the picture at full zoom. --r..: the same picture where it comes to rest
  const r = g.rest, px = o => Object.entries(o).map(([k, v]) => `--${k}:${v}px`).join(';');
  layer.style.cssText = `width:${g.vw}px;height:${g.vh}px;transform:translate(${g.cx - g.vw / (2 * g.S)}px,${g.cy - g.vh / (2 * g.S)}px) scale(${1 / g.S});`
    + px({ vw: g.vw, vh: g.vh, 'art-w': g.w, 'art-h': g.h, ax: g.ax, ay: g.ay, rw: g.w * r.k, rh: g.h * r.k, rx: g.ax + r.tx / 100 * g.w, ry: g.ay + r.ty / 100 * g.h });
  $('.picture .art', roomOf(id)).style.transform = artAt(r, 1); if (g.mat) $('.picture .mat', roomOf(id)).style.transform = matAt(g, 1);
  layer.dataset.room = id;
}
/* the way back shows the frame you came through. The painting has no frame, so it gets one of python */
function frameBack(id) {
  const p = BY[id], mini = $('.back .mini'), c = $('.print', mini), [W, H] = p.bare ? [1, 1] : p.box, [a, b, r, d] = p.bare ? [.2, .2, .8, .8] : p.open, k = 48 / Math.sqrt(W * H);
  mini.style.cssText = `--mw:${(W * k).toFixed(1)}px;--mh:${(H * k).toFixed(1)}px;--ol:${pct(a)};--ot:${pct(b)};--or:${pct(1 - r)};--ob:${pct(1 - d)};--round:${p.oval ? '50%' : '1px'}`;
  mini.classList.toggle('is-bare', !!p.bare); c.dataset.src = p.bare ? 'svg/python.svg' : `svg/frame-${id}.svg`;
  paint(c, W * k, H * k, Math.min(devicePixelRatio, 3) * 1.5);
}
function open(id, g) {
  frameBack(id);
  const room = roomOf(id);
  $$('.room').forEach(r => r.classList.toggle('is-open', r === room));
  place(id, g); layer.hidden = false; layer.classList.remove('is-scrolled', 'is-down'); $('.scroll', room).scrollTop = 0;
  $$('img[data-large]', room).forEach(i => { const big = new Image(); big.referrerPolicy = 'no-referrer'; big.src = i.dataset.large; big.decode().then(() => { i.src = big.src; }).catch(() => { }); i.removeAttribute('data-large'); });
  wall.inert = true;
  $('h1', room).focus({ preventScroll: true });
  paintRoom(id, g);
}
function paintRoom(id, g) { // each picture is painted for the place where it comes to rest
  const jobs = $$('.print', roomOf(id)).map(c => { const k = c.closest('.art') ? g.rest.k : c.matches('.mat') ? g.mat.k : 1; return [c, c.offsetWidth * k, c.offsetHeight * k]; });
  return jobs.reduce((before, [c, w, h]) => before.then(() => paint(c, w, h, Math.min(devicePixelRatio, small.matches ? 2 : 3) * 1.3, small.matches ? 2200 : 3400)), Promise.resolve());
}
function paintAhead(id) { // lay the room out for a moment to read its sizes; nothing reaches the screen
  const g = measure(id), room = roomOf(id);
  room.classList.add('is-open'); layer.hidden = false; place(id, g);
  const done = paintRoom(id, g);
  layer.hidden = true; room.classList.remove('is-open');
  return done;
}
function settle(id) { // we are inside: hold the camera there and bring in the words
  const g = measure(id);
  place(id, g); camera.style.transform = at(g, 1);
  roomOf(id).classList.add('is-settled'); body.classList.remove('is-returning');
  if (id === 'about') idle().then(async () => { for (const c of $$('.cloth', about)) if (here === 'about') { await cut(c); await idle(); } }); // the swatches, once you are inside
}
function home(id) { // we are back at the wall
  const room = roomOf(id);
  camera.style.transform = ''; layer.hidden = true; room.classList.remove('is-open', 'is-settled');
  body.classList.remove('is-inside', 'is-returning'); pieceOf(id).classList.remove('is-target');
  wall.inert = false; here = null;
  if (id === 'about') undress();
  if (small.matches) $$('canvas', room).forEach(c => { c.width = c.height = 0; c.painted = null; }); // phones have less memory: give it back
  $('.frame', pieceOf(id)).focus({ preventScroll: true });
}
const titled = id => { document.title = id ? BY[id].title + ' | Amna Yahia' : HOME; };
const mark = id => $$('a', plan).forEach(a => a.dataset.id === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));

async function land(f) {
  await f.film[0].finished.catch(() => { });
  if (flight !== f) return;
  flight = null;
  if (f.forwards) settle(f.id); else home(f.id);
  f.film.forEach(a => a.cancel());
}
function reverse(forwards) {
  flight.forwards = forwards; titled(forwards && flight.id); body.classList.toggle('is-returning', !forwards);
  flight.film.forEach(a => a.updatePlaybackRate(forwards ? 1 : HOMEWARD));
}

async function enter(id, { instant = false } = {}) {
  const mine = ++turn, piece = pieceOf(id);
  fade?.cancel();
  if (!instant && wallScrolls()) { // where the wall scrolls, bring the frame to the middle first
    const r = piece.getBoundingClientRect(), dy = r.top + r.height / 2 - innerHeight / 2;
    const drawn = small.matches && paintAhead(id), far = Math.abs(dy) > 40; // a phone draws a room only once you ask for it, and finishes that before the camera starts
    if (far) wall.scrollBy({ top: dy, behavior: calm.matches ? 'auto' : 'smooth' });
    if (!calm.matches) await Promise.all([far && stopped(), drawn && Promise.race([drawn, wait(420)])]);
    if (mine !== turn || wanted() !== id) return; // they changed their mind on the way
  }
  here = id; titled(id); mark(id); body.classList.add('is-inside'); piece.classList.add('is-target');
  const g = measure(id);
  if (instant || calm.matches) {
    open(id, g); settle(id);
    if (!instant) layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    return;
  }
  const f = flight = { id, g, forwards: true, film: nearFilm(id, g) };
  await nextFrame(); await nextFrame(); // the camera goes first, the room is drawn behind it
  if (flight !== f) return;
  const lead = f.film[0]; await lead.ready.catch(() => { }); // so there is a start time to copy
  if (flight !== f) return;
  open(id, g);
  const far = farFilm(id, g);
  far.forEach(a => { a.playbackRate = lead.playbackRate; if (lead.startTime !== null) a.startTime = lead.startTime; });
  f.film.push(...far);
  return land(f);
}
async function leave() {
  const mine = ++turn, id = here, room = roomOf(id), scroll = $('.scroll', room);
  if (wallScrolls()) wall.scrollTop += measure(id).cy - innerHeight / 2; // behind the room, bring its frame into view
  titled(null); room.classList.remove('is-settled');
  if (calm.matches) {
    fade = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    await fade.finished.catch(() => { });
    if (mine === turn) { home(id); fade.cancel(); }
    return;
  }
  await wait(240); if (mine !== turn) return; // the words leave first
  const g = measure(id);
  if (scroll.contains($('.picture', room)) && roomy.matches) { g.rest = restOf(id, g, scroll.scrollTop); scroll.scrollTop = 0; } // this picture scrolled with its room: leave from where it is
  place(id, g); body.classList.add('is-returning');
  const f = flight = { id, g, forwards: false, film: [...nearFilm(id, g), ...farFilm(id, g)] };
  f.film.forEach(a => { a.pause(); a.currentTime = TRIP; a.playbackRate = HOMEWARD; a.play(); });
  return land(f);
}
async function swap(id) { // room to room, by the plan or the link at the end
  const mine = ++turn, from = here;
  roomOf(from).classList.remove('is-settled');
  if (!calm.matches) await wait(240); if (mine !== turn) return;
  pieceOf(from).classList.remove('is-target');
  if (from === 'about') undress();
  await enter(id, { instant: true });
  if (calm.matches) return;
  const behind = nearFilm(id, measure(id)); behind.forEach(a => { a.pause(); a.currentTime = TRIP; }); // the wall's copy lies still under the fade
  await layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }).finished.catch(() => { });
  behind.forEach(a => a.cancel());
}

/* ---------- About: three covered buttons, three short stories ---------- */
const about = $('#room-about'), tabs = $$('[role="tab"]', about);
const TEETH = 12, ROOM = 30; // pinking shears, and space around the swatch for its shadow
async function cut(c) { // one swatch: print, zigzag edge and shadow in a single picture, so moving it costs nothing
  const img = await master(c.dataset.src).catch(() => null), dots = Math.min(devicePixelRatio, 2), w = c.offsetWidth, h = c.offsetHeight, key = [w, h, dots].join();
  if (!img || !w || c.painted === key) return;
  const pen = c.getContext('2d'), edge = new Path2D(), R = w - ROOM, B = h - ROOM;
  const snip = (x, y, x2, y2) => { const n = Math.round(Math.hypot(x2 - x, y2 - y) / TEETH), dx = (x2 - x) / n, dy = (y2 - y) / n; for (let i = 0; i < n; i++) { edge.lineTo(x + dx * i, y + dy * i); edge.lineTo(x + dx * (i + .5) - dy / 2, y + dy * (i + .5) + dx / 2); } };
  edge.moveTo(ROOM, ROOM); snip(ROOM, ROOM, R, ROOM); snip(R, ROOM, R, B); snip(R, B, ROOM, B); snip(ROOM, B, ROOM, ROOM); edge.closePath();
  c.width = w * dots; c.height = h * dots; pen.scale(dots, dots);
  pen.shadowColor = '#000c'; pen.shadowBlur = 16 * dots; pen.shadowOffsetY = 7 * dots; pen.fill(edge); pen.shadowColor = 'transparent'; pen.clip(edge);
  const across = +c.dataset.zoom, down = across * img.naturalHeight / img.naturalWidth; // the print at a natural size, every other piece turned over so the joins run on
  for (let i = 0; i * across < w; i++) for (let j = 0; j * down < h; j++) { pen.save(); pen.translate((i + i % 2) * across, (j + j % 2) * down); pen.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); pen.drawImage(img, 0, 0, across + .8, down + .8); pen.restore(); }
  pen.strokeStyle = '#eee5ce'; pen.lineWidth = 3; pen.stroke(edge); // the raw edge of the cloth
  c.painted = key;
}
function choose(name) {
  about.dataset.print = name;
  tabs.forEach(t => { const on = t.dataset.print === name; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
}
async function wear(tab) { // the leopard needs no swatch: it is the wall
  const name = tab.dataset.print; if (name === about.dataset.print) return;
  choose(name);
  const next = $(`.cloth[data-print="${name}"]`, about); if (next) await cut(next);
  if (about.dataset.print === name) $$('.cloth', about).forEach(c => c.classList.toggle('is-worn', c === next));
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => wear(t));
  t.addEventListener('keydown', e => { const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); const n = tabs[(to + tabs.length) % tabs.length]; n.focus(); wear(n); });
});
function undress() { $$('.cloth', about).forEach(c => c.classList.remove('is-worn')); choose('leopard'); }

/* the address decides: links, Back, Forward and Escape all come through here */
const wanted = () => { const id = location.hash.replace(/^#\/?/, ''); return BY[id] ? id : null; };
function route() {
  const id = wanted();
  if (works.open) works.close();
  if (flight) {
    if (id === flight.id) { if (!flight.forwards) reverse(true); return; }
    if (!id) { if (flight.forwards) reverse(false); return; }
    const old = flight; flight = null; home(old.id); old.film.forEach(a => a.cancel());
    return enter(id, { instant: true });
  }
  if (id && id === here) { if (!roomOf(id).classList.contains('is-settled')) { turn++; fade?.cancel(); titled(id); settle(id); } return; }
  if (here && id) swap(id); else if (id) enter(id); else if (here) leave(); else turn++; // the last one cancels a visit that has not started yet
}
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key === 'Escape' && wanted() && !works.open) location.hash = '#/'; });
$('.bar').addEventListener('keydown', e => { // reading keys keep working while the way back or the plan has the focus
  const s = $('.room.is-open .scroll'), page = s.clientHeight * .88, by = { PageDown: page, PageUp: -page, ArrowDown: 64, ArrowUp: -64, End: 1e6, Home: -1e6 }[e.key];
  if (by) { e.preventDefault(); s.scrollBy({ top: by, behavior: calm.matches ? 'auto' : 'smooth' }); }
});
let resized = 0;
addEventListener('resize', () => {
  if (flight) flight.film.forEach(a => a.finish()); // the window changed on the way: arrive at once, then measure again
  const still = () => here && !flight && roomOf(here).classList.contains('is-settled');
  if (still()) settle(here);
  clearTimeout(resized); resized = setTimeout(() => { if (flight) return; paintWall(); if (still()) paintRoom(here, measure(here)); if (here === 'about') $$('.cloth', about).forEach(cut); }, 250);
});
$('[data-cv]').addEventListener('click', e => { e.preventDefault(); e.currentTarget.textContent = 'CV: the PDF is not here yet'; });

$$('.late').forEach(i => i.decode().then(() => i.classList.add('is-here'), () => { })); // if it never comes, the bare canvas stays

/* the plan steps aside while you read. On a phone the way back does too, until you scroll up */
$$('.scroll').forEach(s => {
  let last = 0;
  s.addEventListener('scroll', () => {
    const y = s.scrollTop;
    layer.classList.toggle('is-scrolled', y > 60);
    if (Math.abs(y - last) > 6) { layer.classList.toggle('is-down', y > 60 && y > last); last = y; }
  }, { passive: true });
});

/* ---------- list of works ---------- */
$$('[data-open-works]').forEach(b => b.addEventListener('click', () => { works.showModal(); $$('.print', works).forEach(c => paint(c, c.offsetWidth, c.offsetHeight, Math.min(devicePixelRatio, 2) * 1.2)); }));
works.addEventListener('click', e => { if (e.target === works) works.close(); });

/* ---------- lights on, once the frames are ready to be seen ---------- */
const wallDots = () => Math.min(devicePixelRatio, 3) * (small.matches ? 1.5 : 2);
const paintWall = () => Promise.allSettled($$('#wall .print').map(c => paint(c, c.offsetWidth, c.offsetHeight, wallDots())));
const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 200));
let seen = false; try { seen = !!sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* storage may be blocked: then the lights come up on every visit */ }
const fresh = !wanted() && !calm.matches && !seen;
if (fresh) root.classList.add('is-dark');
if (wanted()) enter(wanted(), { instant: true });
Promise.race([Promise.allSettled([document.fonts.ready, paintWall(), ...$$('#hang img:not(.late)').map(i => i.decode())]), wait(2500)]).then(async () => {
  root.classList.add('ready'); if (fresh) { root.classList.add('reveal'); root.classList.remove('is-dark'); await wait(2300); root.classList.remove('reveal'); } // the entrance is over: measuring later must not start it again
  if (small.matches) return;
  const quiet = async () => { do await idle(); while (flight && !await wait(300)); };
  for (const id of ['projects', 'about', 'experience', 'skills']) { await quiet(); if (!here) await paintAhead(id); } // while nobody is waiting
  if (!navigator.connection?.saveData) for (const c of $$('.moulding[data-fine]')) { // the same frames with twice the tones, for when you pass close to them
    if (!await master(c.dataset.fine).catch(() => null)) continue;
    await quiet(); c.dataset.src = c.dataset.fine; await paint(c, c.offsetWidth, c.offsetHeight, wallDots() * 1.3);
  }
  root.classList.add('is-fine');
});
