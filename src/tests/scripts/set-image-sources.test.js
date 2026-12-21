import { describe, it, expect } from 'vitest';
import { setImageSources } from '../../scripts/utils/utils.js';

const authored = (name, width) => {
  const img = document.createElement('img');
  img.setAttribute('src', `./media_${name}?width=750&format=png&optimize=medium`);
  if (width) img.setAttribute('width', String(width));
  return img;
};

const at = (media) => media.getAttribute('srcset').split(', ').map((entry) => {
  const [url, w] = entry.split(' ');
  const { pathname, search } = new URL(url);
  return [pathname.split('/').pop(), search, w];
});

describe('setImageSources', () => {
  it('offers every width up to the uploaded one, without optimize=medium', () => {
    const media = document.createElement('bd-img');
    setImageSources(authored('a.png', 2480), media);

    expect(at(media)).toEqual([750, 1200, 1600, 2000, 2480]
      .map((w) => ['media_a.png', `?width=${w}&format=webply`, `${w}w`]));
    expect(media.getAttribute('src')).toMatch(/media_a\.png\?width=2480&format=webply$/);
    expect(media.getAttribute('sizes')).toBe('auto, 100vw');
  });

  it('never asks for more pixels than were uploaded', () => {
    const media = document.createElement('bd-img');
    setImageSources(authored('b.jpg', 1000), media);
    expect(at(media).map(([, , w]) => w)).toEqual(['750w', '1000w']);
  });

  it('without a width attribute offers the whole ladder', () => {
    const media = document.createElement('bd-img');
    setImageSources(authored('c.png'), media);
    expect(at(media).map(([, , w]) => w)).toEqual(['750w', '1200w', '1600w', '2000w', '2560w']);
  });

  it('leaves an SVG on its own src', () => {
    const media = document.createElement('bd-img');
    const img = document.createElement('img');
    img.setAttribute('src', './media_d.svg');
    setImageSources(img, media);
    expect(media.getAttribute('src')).toBe('./media_d.svg');
    expect(media.hasAttribute('srcset')).toBe(false);
  });
});
