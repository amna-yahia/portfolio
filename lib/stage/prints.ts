import { type DrawingName, originalOf, printFor } from "@/data/drawings";
import { wait } from "./time";

/** Ready to be painted. */
export type Picture = ImageBitmap | HTMLImageElement;

/** The prints that are here or on their way, by address. They stay packed, so they weigh little. */
const prints = new Map<string, Promise<Blob>>();

/** Old browsers can't read AVIF and get the originals. The first print will tell. */
let canReadPrints: boolean | undefined;

async function download(address: string): Promise<Blob> {
  // next.config.mjs says what the edition is for.
  const answer = await fetch(`${address}?${process.env.EDITION_OF_PRINTS}`);
  if (!answer.ok) throw new Error(`${address} answered ${answer.status}`);
  return answer.blob();
}

function load(address: string): Promise<Blob> {
  let print = prints.get(address);
  if (!print) {
    // A phone that changes its network breaks off everything that is on its way.
    print = download(address).catch(async () => {
      await wait(500);
      return download(address);
    });
    print.catch(() => prints.delete(address)); // so it can be tried again later
    prints.set(address, print);
  }
  return print;
}

/** Curves and old photos: only an image element can read both. */
async function loadOriginal(name: DrawingName): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = originalOf(name);
  await image.decode();
  return image;
}

/** Only gets a print, so it is here by the time it has to be painted. */
export async function fetchPrint(name: DrawingName, dots: number): Promise<void> {
  if (canReadPrints === false) await loadOriginal(name);
  else await load(printFor(name, dots));
}

/**
 * A picture of a drawing that is at least this many dots wide. Unpacking a large
 * print takes up to a tenth of a second. An image element would do that on the
 * page's own thread, where everything else has to wait for it. A bitmap doesn't.
 */
export async function pictureOf(name: DrawingName, dots: number): Promise<Picture> {
  const address = printFor(name, dots);
  if (canReadPrints !== false && address !== originalOf(name)) {
    const print = await load(address).catch(() => null);
    try {
      if (print) {
        const picture = await createImageBitmap(print);
        canReadPrints = true;
        return picture;
      }
    } catch {
      canReadPrints ??= false; // if others could be read, only this one is broken
    }
  }
  return loadOriginal(name);
}

/** Unpacked, a picture is a hundred times as heavy. So this is for when it has been painted. */
export function letGo(picture: Picture): void {
  if ("close" in picture) picture.close();
}

/** Somebody asked their browser to load no more than it has to. */
export function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData === true;
}
