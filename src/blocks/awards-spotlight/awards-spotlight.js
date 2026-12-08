import { load } from '@repobit/dex-system-design/loader';
import {
  fullWidthOnPhone, getSectionContent, liftSectionHeader, wrapSectionInDsSection,
} from '../../scripts/utils/utils.js';

/*
 * The Proven section's awards carousel, on the design system's
 * <bd-awards layout="spotlight">, under the section header. Authored one
 * award a row: an h3, a paragraph, and the award's mark (a picture), in any
 * cell order; each is a bd-award. The section's button links (Consumer /
 * Enterprise Recognition), which liftSectionHeader leaves under the header,
 * become primary bd-buttons.
 *
 * An award without a heading is a quote: its first paragraph the quote and
 * the ones after it the source and date, one a line, as the award's caption
 * (the Solutions Refresh "Trusted by Experts" card).
 */

// The award marks are exported at 1.5x the size the design draws them (160 wide).
const ASSET_SCALE = 1.5;

// The carousel's and its dots' accessible names: bd-awards has no words of its own
const LABEL = 'Awards and recognition';
const ITEM_LABEL = 'Go to award';

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

/** A row as a bd-award: its mark the logo bd-img, its h3 the title, its paragraph the text. */
const buildAward = (row) => {
  const title = row.querySelector('h1, h2, h3, h4, h5, h6');
  const img = row.querySelector('picture img, img');
  const [body, ...rest] = [...row.querySelectorAll('p')].filter((p) => text(p) && !p.querySelector('picture, img'));
  if (!title && !img) return null;

  const award = document.createElement('bd-award');
  if (img) {
    const logo = document.createElement('bd-img');
    logo.slot = 'media';
    logo.setAttribute('src', img.currentSrc || img.src);
    logo.setAttribute('alt', img.getAttribute('alt') || '');
    const width = Number(img.getAttribute('width'));
    const height = Number(img.getAttribute('height'));
    if (width && height) {
      logo.setAttribute('width', String(Math.round(width / ASSET_SCALE)));
      logo.setAttribute('height', String(Math.round(height / ASSET_SCALE)));
    }
    // a mark is never cropped: it shows whole in the award's column
    logo.setAttribute('fit', 'contain');
    award.append(logo);
  }
  if (text(title)) {
    // an h3: each award sits under the section's h2
    const heading = document.createElement('bd-h');
    heading.slot = 'title';
    heading.setAttribute('as', 'h3');
    heading.textContent = text(title);
    award.append(heading);
  }
  // the paragraph is the award's default slot
  if (text(body)) award.append(text(body));
  // the paragraphs after it are the source and its date, one a line: "PCMag", "April 22, 2026"
  if (rest.length) {
    const caption = document.createElement('span');
    caption.slot = 'caption';
    rest.forEach((p, i) => {
      if (i) caption.append(document.createElement('br'));
      caption.append(text(p));
    });
    award.append(caption);
  }
  return award;
};

/**
 * The section's authored button links, as primary DS buttons in the section
 * header's actions: 24 under its words, centred, in a row from md and across
 * the column on a phone (fullWidthOnPhone). Without a header of its own the
 * section gets one holding only the buttons. The links stay as they are if
 * the buttons fail to load.
 */
const liftActions = async (block, lifted) => {
  const section = block.closest('.section');
  const wrapper = section && getSectionContent(section).querySelector(':scope > .default-content-wrapper');
  const containers = [...(wrapper?.querySelectorAll(':scope > .button-container') || [])];
  if (!containers.length) return;

  const header = lifted || document.createElement('bd-section-header');
  if (!lifted) header.setAttribute('layout', 'centered');
  const buttons = containers.map((container) => {
    const link = container.querySelector('a');
    const button = document.createElement('bd-button');
    button.slot = 'actions';
    button.setAttribute('appearance', 'primary');
    button.setAttribute('href', link?.getAttribute('href') || '');
    button.textContent = text(link);
    return button;
  });
  fullWidthOnPhone(...buttons);
  try {
    await load(['bd-button', 'bd-section-header']);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('awards-spotlight: DSN import failed, keeping the authored links', err);
    return;
  }
  header.append(...buttons);
  if (!lifted) containers[0].before(header);
  containers.forEach((container) => container.remove());
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  // the section's heading and lead, as bd-section-header: Proven is centred in
  // every frame, so the block asks for it rather than leaving it to metadata
  const header = liftSectionHeader(block, { layout: 'centered' });

  const spotlight = document.createElement('bd-awards');
  spotlight.setAttribute('layout', 'spotlight');
  // the awards advance on their own, at the carousel's own pace
  spotlight.setAttribute('autoplay', '');
  // the carousel has no title of its own to name it: the section header is outside it
  spotlight.setAttribute('label', LABEL);
  spotlight.setAttribute('item-label', ITEM_LABEL);
  spotlight.append(...[...block.children].map(buildAward).filter(Boolean));
  try {
    await load(spotlight);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('awards-spotlight: DSN import failed, keeping the authored content', err);
    await header;
    return;
  }
  block.replaceChildren(spotlight);

  await liftActions(block, await header);
}
