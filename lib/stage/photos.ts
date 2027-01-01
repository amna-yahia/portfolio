/**
 * On the wall the portrait is not much larger than a coin, so it starts with a
 * small photo. This gets the large one, for whoever walks up to it.
 */
export async function enlargePhotos(parent: HTMLElement): Promise<void> {
  const photos = parent.querySelectorAll<HTMLImageElement>("img[data-sizes-up-close]");
  for (const photo of photos) {
    const sizes = photo.dataset.sizesUpClose!;
    if (photo.sizes === sizes) continue;
    const large = new Image();
    large.sizes = sizes;
    large.srcset = photo.srcset;
    try {
      // Otherwise there could be a gap between the two.
      await large.decode();
      photo.decoding = "sync";
      photo.sizes = sizes;
    } catch {
      // The small one is still there.
    }
  }
}
