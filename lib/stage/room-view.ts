import type { DrawingName } from "@/data/drawings";
import type { RoomId } from "@/data/rooms";
import { type Elements, partOf, requirePart } from "./elements";
import { fetchFor, paint, paintVisiblePart, wipe } from "./paint";
import { savesData } from "./prints";
import { backdropAt, pictureAt, roomInFrame, type Shot } from "./shot";
import { holdsOneRoom, type WindowShape } from "./window-shape";

/** One room as the stage sees it: where it is, what is painted, and whether it is open. */
export class RoomView {
  readonly element: HTMLElement;
  readonly scroll: HTMLElement;

  constructor(
    readonly id: RoomId,
    private readonly elements: Elements,
    private readonly shape: WindowShape,
  ) {
    this.element = elements.roomOf(id);
    this.scroll = requirePart(this.element, "scroll");
  }

  get isSettled(): boolean {
    return this.element.hasAttribute("data-settled");
  }

  get pictureScrolls(): boolean {
    return (
      this.shape.roomy.matches &&
      this.scroll.contains(partOf(this.element, "picture"))
    );
  }

  open(): void {
    for (const room of this.elements.rooms) {
      const isThis = room === this.element;
      room.toggleAttribute("data-open", isThis);
      if (!isThis && holdsOneRoom(this.shape)) {
        room.querySelectorAll("canvas").forEach(wipe);
      }
    }
    this.element.removeAttribute("data-scrolled");
    this.element.removeAttribute("data-down");
    this.elements.layer.hidden = false;
    this.scroll.scrollTop = 0;
    this.takeFocus();
  }

  takeFocus(): void {
    requirePart(this.element, "start").focus({ preventScroll: true });
  }

  close(): void {
    this.elements.layer.hidden = true;
    this.element.removeAttribute("data-open");
    this.element.removeAttribute("data-settled");
    this.soften();
  }

  /**
   * While the camera moves, the room is tucked into the opening of its frame at
   * a fraction of its size. Once you are inside it simply fills the window.
   */
  place(shot: Shot, where: "in its frame" | "in the window"): void {
    const { layer, root } = this.elements;
    this.arrange(shot);
    layer.style.transform = where === "in its frame" ? roomInFrame(shot) : "";
    root.toggleAttribute("data-placed", true);
  }

  /** Hands the numbers of a shot to the stylesheet. Other rooms don't notice. */
  arrange(shot: Shot): void {
    const { picture, rest } = shot;
    const { style } = this.element;
    this.fit();
    const lengths = {
      "--picture-width": picture.width,
      "--picture-height": picture.height,
      "--picture-x": picture.x,
      "--picture-y": picture.y,
      "--rest-height": picture.height * rest.scale,
      "--rest-x": picture.x + (rest.shiftX / 100) * picture.width,
      "--rest-y": picture.y + (rest.shiftY / 100) * picture.height,
    };
    for (const [name, length] of Object.entries(lengths)) {
      style.setProperty(name, `${length}px`);
    }

    requirePart(this.element, "art").style.transform = pictureAt(shot, 1);
    const backdrop = partOf(this.element, "backdrop");
    if (backdrop) backdrop.style.transform = backdropAt(shot, 1);
  }

  /** The layer is as large as the window, in the same pixels the shot is measured in. */
  private fit(): void {
    const { layer, view } = this.elements;
    layer.style.setProperty("--view-width", `${view.width}px`);
    layer.style.setProperty("--view-height", `${view.height}px`);
  }

  /** Lays the room out for a moment to read or paint something. Nothing reaches the screen. */
  whileLaidOut<Result>(read: () => Result): Result {
    const { layer } = this.elements;
    this.fit();
    const wasHidden = layer.hidden;
    const wasOpen = this.element.hasAttribute("data-open");
    layer.hidden = false;
    this.element.toggleAttribute("data-open", true);
    const result = read();
    layer.hidden = wasHidden;
    this.element.toggleAttribute("data-open", wasOpen);
    return result;
  }

  /**
   * Paints the prints for the size they have once you are inside. The ones
   * further down can wait until the camera has arrived.
   */
  async paint(shot: Shot, which: "all" | "in view" = "all"): Promise<void> {
    const jobs = this.jobsFor(shot, which);
    for (const { canvas, options } of jobs) {
      const isLate = canvas.dataset.late !== undefined;
      if (!isLate) void paint(canvas, options); // these can travel together
    }
    for (const { canvas, options } of jobs) await paint(canvas, options);
  }

  /** What can be done before somebody walks in, one print at a time. */
  tasks(shot: Shot, how: "paint" | "fetch"): (() => Promise<void>)[] {
    return this.jobsFor(shot, "all").map(({ canvas, options }) => () =>
      how === "paint" ? paint(canvas, options) : fetchFor(canvas, options),
    );
  }

  private jobsFor(shot: Shot, which: "all" | "in view") {
    const small = this.shape.small.matches;
    const density = Math.min(devicePixelRatio, small ? 2 : 3) * 1.3;
    const limit = small ? 2200 : 3400;

    const prints = this.prints.filter(
      ({ dataset }) => which === "all" || dataset.late === undefined,
    );
    return prints.map((canvas) => {
      const isBackdrop = canvas.dataset.part === "backdrop";
      const isPicture = canvas.closest('[data-part="art"]') !== null;
      const scale = isPicture
        ? shot.rest.scale
        : isBackdrop
          ? shot.backdrop!.scale
          : 1;
      return {
        canvas,
        options: {
          name: this.drawingFor(canvas),
          width: canvas.offsetWidth * scale,
          height: canvas.offsetHeight * scale,
          density,
          limit,
          turned: isBackdrop && this.shape.stacked.matches,
        },
      };
    });
  }

  async sharpen(): Promise<void> {
    if (savesData()) return; // it could take a larger print
    const sharp = partOf(this.element, "sharp");
    const print = requirePart(this.element, "art").querySelector("canvas");
    if (!(sharp instanceof HTMLCanvasElement) || !print) return;

    const isBetter = await paintVisiblePart(
      sharp,
      print,
      this.drawingFor(print),
      this.elements.view,
    );
    if (!isBetter || !this.isSettled) return;
    sharp.hidden = false;
    sharp.animate([{ opacity: 0 }, { opacity: 1 }], 260);
  }

  /** Puts the sharp copy away. It only fits while nothing moves. */
  soften(): void {
    const sharp = partOf(this.element, "sharp");
    if (!(sharp instanceof HTMLCanvasElement)) return;
    sharp.hidden = true;
    wipe(sharp);
  }

  private get prints(): HTMLCanvasElement[] {
    return [
      ...this.element.querySelectorAll<HTMLCanvasElement>("canvas[data-print]"),
    ];
  }

  private drawingFor({ dataset }: HTMLCanvasElement): DrawingName {
    const large = this.shape.small.matches ? undefined : dataset.printLarge;
    return (large ?? dataset.print) as DrawingName;
  }
}
