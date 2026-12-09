import { load } from '@repobit/dex-system-design/loader';
import { getSectionContent, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

// The logo assets are exported at 1.5x the size Figma draws them.
const ASSET_SCALE = 1.5;

/* The space between two logos, the steps bd-logo-marquee names for each
   strip; the speed is the component's own, 35s for both. */
const GAPS = {
  default: '48',
  awards: '24',
};

/* The awards strip's logos fit an 80px box, as the 120px exports draw it: a
   mark exported bigger is scaled down to it, keeping its shape. */
const AWARD_BOX = 80;

/* bd-logo-marquee clones its items into its shadow root, where block CSS does
   not reach, so anything the copies must share is set inline on the item. */
const sizeLogo = (picture, box = Infinity) => {
  const img = picture.querySelector('img');
  if (!img) return null;
  const width = Number(img.getAttribute('width'));
  const height = Number(img.getAttribute('height'));
  img.style.display = 'block';
  img.style.maxWidth = 'none';
  if (width && height) {
    const scale = Math.min(1 / ASSET_SCALE, box / width, box / height);
    img.style.width = `${Math.round(width * scale)}px`;
    img.style.height = `${Math.round(height * scale)}px`;
  }
  return picture;
};

// "**#1** most awarded": the bold part is the display figure, the rest its label.
const buildTextItem = (cell) => {
  const strong = cell.querySelector('strong, b');
  const figure = strong?.textContent.trim() || '';
  const rest = cell.cloneNode(true);
  rest.querySelector('strong, b')?.remove();
  const label = rest.querySelector('p') || rest;

  const item = document.createElement('span');
  item.style.cssText = 'display: inline-flex; align-items: center; gap: var(--spacing-8); --bd-paragraph-margin-bottom: 0;';

  if (figure) {
    const display = document.createElement('bd-display');
    display.setAttribute('appearance', 'md');
    display.textContent = figure;
    item.append(display);
  }

  if (label.textContent.trim()) {
    const p = document.createElement('bd-p');
    p.setAttribute('appearance', 'small');
    // one word a line, as Figma stacks "most / awarded"
    p.style.width = 'min-content';
    p.append(...label.childNodes);
    item.append(p);
  }

  return item.childElementCount ? item : null;
};

const getLabel = (block, textItem) => {
  if (textItem) return textItem.textContent.replace(/\s+/g, ' ').trim();
  const section = block.closest('.section');
  const wrapper = section && getSectionContent(section).querySelector(':scope > .default-content-wrapper');
  // a block earlier in the section may have lifted the heading into bd-section-header's title slot
  const lifted = wrapper?.querySelector(':scope > bd-section-header > bd-h[slot="title"]')?.textContent.trim();
  return lifted || wrapper?.querySelector(':is(h1, h2, h3)')?.textContent.trim() || '';
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);

  const awards = block.classList.contains('awards');
  // Logos can be one per row or several in one cell; keep the authored order.
  const items = [];
  let textItem = null;
  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    const pictures = [...cell.querySelectorAll('picture')];
    if (pictures.length) {
      pictures.forEach((picture) => {
        const logo = sizeLogo(picture, awards ? AWARD_BOX : Infinity);
        if (logo) items.push(logo);
      });
      return;
    }
    if (!cell.textContent.trim()) return;
    const item = buildTextItem(cell);
    if (!item) return;
    if (!textItem) textItem = item;
    items.push(item);
  });

  if (!items.length) {
    block.replaceChildren();
    return;
  }

  const marquee = document.createElement('bd-logo-marquee');
  marquee.setAttribute('gap', awards ? GAPS.awards : GAPS.default);
  /* No pause button on the strips, by request (2026-10-26): they still hold
     while the pointer or focus is on them, and stand still under reduced
     motion. */
  marquee.toggleAttribute('without-pause-button', true);
  const label = getLabel(block, textItem);
  if (label) marquee.setAttribute('label', label);
  marquee.append(...items);

  try {
    await load(marquee);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('logo-marquee: DSN import failed, continuing with native rendering', err);
  }
  block.replaceChildren(marquee);
}
