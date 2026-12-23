// Matches each line in photos.yaml with its picture in src/photos.
import type { ImageMetadata } from 'astro';
import { photos as list } from '../check/words.ts';

const files = import.meta.glob<{ default: ImageMetadata }>('../photos/*.jpg', { eager: true });

export const photos = () =>
  list().map(({ file, alt }) => {
    const picture = files[`../photos/${file}`];
    if (!picture) throw new Error(`src/words/photos.yaml: there is no photo called ${file} in src/photos`);
    return { src: picture.default, alt };
  });
