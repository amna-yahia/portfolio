import { pieceOf, type RoomId } from "@/data/rooms";
import { type Elements, requirePart } from "./elements";
import { holdCloseUp, HOMEWARD, roomFilm, TRIP, wallFilm } from "./film";
import { enlargePhotos } from "./photos";
import { tellRoom } from "./room-events";
import { RoomView } from "./room-view";
import { composeShot, scrolledRest, type Shot } from "./shot";
import { idle, nextFrame, wait } from "./time";
import type { WindowShape } from "./window-shape";

type Flight = { room: RoomView; film: Animation[]; forwards: boolean };

/** The words leave a room before the camera does. */
const WORDS_LEAVE = 240;
/** And they need a moment to come in. */
const WORDS_ARRIVE = 1100;

/**
 * One camera moves. It carries the wall and, tucked into the opening of the
 * frame you picked, the room behind it.
 *
 * The stage only knows one request: goTo. It works out what that means from
 * where you are, also when you are still on your way.
 */
export class Stage {
  /** The room you are in, on the way to, or coming back from. */
  private here: RoomView | null = null;
  private flight: Flight | null = null;
  /** Short-lived extras: a fade, or the picture held still underneath one. */
  private extras: Animation[] = [];
  /** Goes up with every request, so an older one can tell it was overtaken. */
  private request = 0;

  constructor(
    private readonly elements: Elements,
    private readonly shape: WindowShape,
  ) {}

  /** Nobody is in a room or on the way to one. */
  get isAtTheWall(): boolean {
    return this.here === null && this.flight === null;
  }

  get isMoving(): boolean {
    return this.flight !== null;
  }

  goTo(goal: RoomId | null): void {
    if (this.flight) return this.redirect(this.flight, goal);

    if (goal && goal === this.here?.id) {
      // Back in the same room before the words were gone.
      if (!this.here.isSettled) {
        this.overtake();
        this.settle(this.here);
      }
    } else if (goal && this.here) {
      void this.swap(this.here, goal);
    } else if (goal) {
      void this.enter(goal);
    } else if (this.here) {
      void this.leave(this.here);
    } else {
      this.overtake(); // a visit that had not started yet
    }
  }

  /** Straight in, for an address that points to a room. Done once all its prints are there. */
  async arrive(goal: RoomId): Promise<void> {
    this.overtake();
    await this.stepInside(this.roomFor(goal));
  }

  /** No walk. For when the browser has already shown the way there by itself. */
  jumpTo(goal: RoomId | null): void {
    this.overtake();
    this.flight?.film.forEach((animation) => animation.cancel());
    this.flight = null;

    const { here } = this;
    if (here && here.id === goal) {
      if (!here.isSettled) this.settle(here);
      return;
    }
    if (here) {
      if (goal === null) this.bringIntoView(here);
      this.comeHome(here);
    }
    if (goal) void this.arrive(goal);
  }

  resize(): void {
    // The window changed on the way: arrive at once, then measure again.
    this.flight?.film.forEach((animation) => animation.finish());
    this.dropExtras();
    if (this.here?.isSettled && !this.flight) this.hold(this.here);
  }

  /** After the last step of a resize, the prints may need more dots. */
  repaint(): void {
    if (this.here?.isSettled && !this.flight) {
      void this.finish(this.here, this.measure(this.here));
    }
  }

  /** Paints a room before anyone asks for it, or only gets its pictures. */
  prepare(id: RoomId, how: "paint" | "fetch" = "paint"): Promise<void> {
    const room = this.roomFor(id);
    const shot = this.measure(room);
    return room.whileLaidOut(() => {
      room.arrange(shot);
      return how === "paint" ? room.paint(shot) : room.fetch(shot);
    });
  }

  /**
   * The first time the camera moves, the browser draws the whole wall again for
   * it, and that takes a quarter of a second. So the camera is held at the very
   * start of a flight for a moment, where nothing can be seen moving.
   */
  async warmUp(): Promise<void> {
    if (!this.isAtTheWall || this.shape.calm.matches) return;
    const room = this.roomFor("about");
    const film = this.filmTheWall(room, this.measure(room));
    film.forEach((animation) => animation.updatePlaybackRate(0.0001));
    for (let held = 0; held < 420 && this.isAtTheWall; held += 60) {
      await wait(60);
    }
    film.forEach((animation) => animation.cancel());
  }

  dispose(): void {
    this.overtake();
    this.flight?.film.forEach((animation) => animation.cancel());
    this.flight = null;
    this.here = null;
  }

  /* ---------- the four moves ---------- */

  private async enter(goal: RoomId): Promise<void> {
    const request = this.overtake();
    const { calm } = this.shape;
    const room = this.roomFor(goal);

    if (this.wallScrolls) {
      await this.bringToTheMiddle(room);
      if (request !== this.request) return; // they changed their mind on the way
    }
    if (calm.matches) {
      void this.stepInside(room);
      this.elements.layer.animate([{ opacity: 0 }, { opacity: 1 }], 220);
      return;
    }

    this.pickOut(room);
    const shot = this.measure(room);
    const flight: Flight = {
      room,
      forwards: true,
      film: this.filmTheWall(room, shot),
    };
    this.flight = flight;

    // The camera goes first, the room is drawn behind it.
    await nextFrame();
    await nextFrame();
    const [camera] = flight.film;
    await camera.ready.catch(() => {});
    if (this.flight !== flight) return;

    void this.open(room, shot, "in its frame");
    const late = roomFilm(this.elements.layer, room.element, shot);
    for (const animation of late) {
      animation.playbackRate = camera.playbackRate;
      if (camera.startTime !== null) animation.startTime = camera.startTime;
    }
    flight.film.push(...late);
    await this.land(flight);
  }

  private async leave(room: RoomView): Promise<void> {
    const request = this.overtake();
    const { calm } = this.shape;

    this.bringIntoView(room);
    this.unsettle(room);

    if (calm.matches) {
      const fade = this.elements.layer.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 200,
        fill: "forwards",
      });
      this.extras = [fade];
      await fade.finished.catch(() => {});
      if (request !== this.request) return;
      this.comeHome(room);
      fade.cancel();
      return;
    }

    await wait(WORDS_LEAVE);
    if (request !== this.request) return;

    const shot = this.measure(room);
    if (room.pictureScrolls) {
      // This picture scrolled with its room, so leave from where it is now.
      shot.rest = scrolledRest(shot, room.scroll.scrollTop);
      room.scroll.scrollTop = 0;
    }
    room.place(shot, "in its frame");
    this.elements.root.toggleAttribute("data-returning", true);

    const film = [
      ...this.filmTheWall(room, shot),
      ...roomFilm(this.elements.layer, room.element, shot),
    ];
    for (const animation of film) {
      animation.pause();
      animation.currentTime = TRIP;
      animation.playbackRate = HOMEWARD;
      animation.play();
    }
    this.flight = { room, film, forwards: false };
    await this.land(this.flight);
  }

  /** From room to room, by the little plan or the link at the end. */
  private async swap(from: RoomView, goal: RoomId): Promise<void> {
    const request = this.overtake();
    const { calm } = this.shape;

    this.unsettle(from);
    if (!calm.matches) await wait(WORDS_LEAVE);
    if (request !== this.request) return;

    from.close();
    tellRoom(from.element, "room:left");
    const room = this.roomFor(goal);
    void this.stepInside(room);
    if (calm.matches) return;

    // The room fades in over its own picture on the wall, seen from up close.
    const { layer } = this.elements;
    const shot = this.measure(room);
    const still = holdCloseUp(this.filmTheWall(room, shot), layer, shot);
    const fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 380,
      easing: "ease-out",
    });
    this.extras = [...still, fade];
    await fade.finished.catch(() => {});
    still.forEach((animation) => animation.cancel());
  }

  /** A new request while the camera is still moving. */
  private redirect(flight: Flight, goal: RoomId | null): void {
    if (goal === flight.room.id) return this.turnRound(flight, true);
    if (goal === null) return this.turnRound(flight, false);
    this.jumpTo(goal);
  }

  /* ---------- steps the moves have in common ---------- */

  private turnRound(flight: Flight, forwards: boolean): void {
    if (flight.forwards === forwards) return;
    flight.forwards = forwards;
    this.elements.root.toggleAttribute("data-returning", !forwards);
    for (const animation of flight.film) {
      animation.updatePlaybackRate(forwards ? 1 : HOMEWARD);
    }
  }

  private async land(flight: Flight): Promise<void> {
    await flight.film[0].finished.catch(() => {});
    if (this.flight !== flight) return;
    this.flight = null;
    // From here on the room fills the window by itself. The camera is back at
    // zero behind it, ready to be measured. None of this can be seen.
    flight.film.forEach((animation) => animation.cancel());
    if (flight.forwards) this.settle(flight.room);
    else this.comeHome(flight.room);
  }

  private async stepInside(room: RoomView): Promise<void> {
    this.pickOut(room);
    const shot = this.measure(room);
    void this.open(room, shot, "in the window");
    this.settle(room);
    await room.paint(shot);
  }

  /** Everything else on the wall makes way for this frame. */
  private pickOut(room: RoomView): void {
    const { root } = this.elements;
    root
      .querySelector("[data-piece][data-target]")
      ?.removeAttribute("data-target");
    const piece = this.elements.pieceOf(room.id);
    piece.toggleAttribute("data-target", true);
    void enlargePhotos(piece);
    root.toggleAttribute("data-inside", true);
    this.here = room;
  }

  private async open(
    room: RoomView,
    shot: Shot,
    where: "in its frame" | "in the window",
  ): Promise<void> {
    room.place(shot, where);
    this.elements.wall.inert = true;
    room.open();
    await room.paint(shot, "in view");
    tellRoom(room.element, "room:entered");
  }

  /** You are inside: the words come in. */
  private settle(room: RoomView): void {
    const shot = this.hold(room);
    room.element.toggleAttribute("data-settled", true);
    this.elements.root.removeAttribute("data-returning");
    void this.finish(room, shot, WORDS_ARRIVE);
  }

  /** Lets the room fill the window as it is now. */
  private hold(room: RoomView): Shot {
    const shot = this.measure(room);
    room.place(shot, "in the window");
    room.soften();
    return shot;
  }

  /** The last touches, once nothing moves any more. */
  private async finish(room: RoomView, shot: Shot, pause = 0): Promise<void> {
    await room.paint(shot);
    await wait(pause);
    await idle();
    if (this.here !== room || !room.isSettled) return;
    tellRoom(room.element, "room:ready");
    await room.sharpen();
  }

  private unsettle(room: RoomView): void {
    room.element.removeAttribute("data-settled");
    room.soften();
  }

  /** You are back at the wall, in front of the frame you came out of. */
  private comeHome(room: RoomView): void {
    const { root, wall } = this.elements;
    const piece = this.elements.pieceOf(room.id);
    room.close();
    root.removeAttribute("data-inside");
    root.removeAttribute("data-returning");
    piece.removeAttribute("data-target");
    wall.inert = false;
    this.here = null;
    tellRoom(room.element, "room:left");
    piece.querySelector("a")?.focus({ preventScroll: true });
  }

  private overtake(): number {
    this.dropExtras();
    return ++this.request;
  }

  private dropExtras(): void {
    this.extras.forEach((animation) => animation.cancel());
    this.extras = [];
  }

  private roomFor(id: RoomId): RoomView {
    return new RoomView(id, this.elements, this.shape);
  }

  private filmTheWall(room: RoomView, shot: Shot): Animation[] {
    const { camera } = this.elements;
    return wallFilm(camera, this.elements.pieceOf(room.id), shot);
  }

  private measure(room: RoomView): Shot {
    const piece = this.elements.pieceOf(room.id);
    // No measuring while the frame is still being hung, or leans to the pointer.
    for (const animation of piece.getAnimations()) {
      if (animation instanceof CSSAnimation) animation.finish();
    }
    piece.toggleAttribute("data-measured", true);
    const hanging = requirePart(piece, "hanging").getBoundingClientRect();
    const opening = requirePart(piece, "opening").getBoundingClientRect();
    piece.removeAttribute("data-measured");

    return composeShot({
      piece: pieceOf(room.id),
      hanging,
      opening,
      view: this.elements.view,
      shape: this.shape,
      papersHeight: () =>
        room.whileLaidOut(() => requirePart(room.element, "papers").offsetHeight),
    });
  }

  /* ---------- where the wall is longer than the window ---------- */

  private get wallScrolls(): boolean {
    return getComputedStyle(this.elements.wall).overflowY === "auto";
  }

  /** Behind the room, the wall scrolls to the frame you will come out of. */
  private bringIntoView(room: RoomView): void {
    if (!this.wallScrolls) return;
    const { target, view } = this.measure(room);
    this.elements.wall.scrollTop += target.y - view.height / 2;
  }

  private async bringToTheMiddle(room: RoomView): Promise<void> {
    const { wall } = this.elements;
    const { calm, small } = this.shape;
    const box = this.elements.pieceOf(room.id).getBoundingClientRect();
    const distance = box.top + box.height / 2 - this.elements.view.height / 2;
    // A phone draws a room only when you ask for it, and before the camera starts.
    const drawn = small.matches ? this.prepare(room.id) : null;
    const isFar = Math.abs(distance) > 40;

    if (isFar) {
      wall.scrollBy({
        top: distance,
        behavior: calm.matches ? "auto" : "smooth",
      });
    }
    if (calm.matches) return;
    await Promise.all([
      isFar && this.wallStops(),
      drawn && Promise.race([drawn, wait(420)]),
    ]);
  }

  /** A camera that starts while the wall still scrolls would aim at the wrong place. */
  private async wallStops(): Promise<void> {
    const { wall } = this.elements;
    const from = performance.now();
    let last = -1;
    let still = 0;
    while (performance.now() - from < 900) {
      still = wall.scrollTop === last ? still + 1 : 0;
      last = wall.scrollTop;
      if (still > 3 && performance.now() - from > 120) return;
      await nextFrame();
    }
  }
}
