import { load } from '@repobit/dex-system-design/loader';
import {
  getSectionContent, liftSectionHeader, wrapSectionInDsSection,
} from '../../scripts/utils/utils.js';

/*
 * DEPRECATED: new pages use Cards Grid (standard, blue or centered), which
 * draws every one of these cards from the same table. Kept for the pages that
 * still use it.
 *
 * Cards on the design system's bd-card-grid. Authored one card a row: an icon
 * (a span.icon, or else the first picture), the title in one heading or more,
 * then paragraphs, pictures and a link, which is the card's CTA. A first row
 * holding only a heading is the grid's own title. The copy that opens the
 * section is its bd-section-header, and the section's link-only paragraphs
 * are CTAs under the cards. A paragraph that opens on a bold label and a line
 * break (**Guards**, then the line under it) is the card's caption, the
 * design system's caption paragraph (its label Medium).
 *
 * A short plain paragraph above the card's heading (Money) is its tag: a
 * bd-badge (fill, brand) heading the card in its media row, 16 over its
 * title; the card is otherwise the normal card. A list is a bd-list, in its place in the
 * copy. In a card that holds a list, a link is the card's read-more link (a
 * bold bd-link with an arrow, "Responsible AI principles") and not a button.
 *
 * Section styles: `centered` centres each card's parts, `blue` puts the cards
 * on the brand wash. Section Metadata `shape` (rounded) rounds every CTA.
 */

const HEADINGS = 'h1, h2, h3, h4, h5, h6';

const iconName = (el) => [...(el?.classList || [])]
  .find((cls) => cls.startsWith('icon-'))
  ?.substring(5);

/** An authored picture as a bd-img: its source, its alt, and its size as an aspect hint. */
const toImg = (picture) => {
  const img = picture.querySelector('img');
  const src = img?.currentSrc || img?.getAttribute('src');
  if (!src) return null;
  const image = document.createElement('bd-img');
  image.setAttribute('src', src);
  image.setAttribute('alt', img.getAttribute('alt') || '');
  ['width', 'height'].forEach((name) => {
    if (img.hasAttribute(name)) image.setAttribute(name, img.getAttribute(name));
  });
  return image;
};

/** The card's icon, a bd-img the card sizes to its icon frame, and the picture it came from. */
const getIcon = (row) => {
  const name = iconName(row.querySelector('[class*="icon-"]'));
  if (name) {
    const icon = document.createElement('bd-img');
    icon.slot = 'icon';
    icon.setAttribute('src', `/common/icons/${name}.svg`);
    // the title beside it says what the card is about
    icon.setAttribute('alt', '');
    return { icon };
  }

  const picture = row.querySelector('picture');
  const icon = picture && toImg(picture);
  if (icon) icon.slot = 'icon';
  return { icon, picture };
};

/** A picture in a card's copy, inside a bd-link when it is authored as a linked image. */
const toMedia = (picture) => {
  const image = toImg(picture);
  const anchor = picture.closest('a.linked-image');
  if (!image || !anchor) return image;
  const link = document.createElement('bd-link');
  link.setAttribute('href', anchor.getAttribute('href') || '');
  if (anchor.target) link.setAttribute('target', anchor.target);
  image.slot = 'start';
  link.append(image);
  return link;
};

/** A paragraph opening on a bold label, then a line break: a caption. */
const isCaption = (p) => {
  const [label, next] = [...p.childNodes].filter((node) => node.nodeType !== Node.TEXT_NODE
    || node.textContent.trim());
  return ['STRONG', 'B'].includes(label?.nodeName) && next?.nodeName === 'BR';
};

const buildCta = (link, shape) => {
  const button = document.createElement('bd-button');
  button.setAttribute('appearance', 'accent');
  button.setAttribute('href', link.getAttribute('href') || '');
  if (shape) button.setAttribute('shape', shape);
  button.textContent = link.textContent.trim();
  return button;
};

/** A link in a card that holds a list: the card's read-more link, bold with an arrow. */
const buildReadMore = (link) => {
  const more = document.createElement('bd-link');
  more.setAttribute('href', link.getAttribute('href') || '');
  if (link.target) more.setAttribute('target', link.target);
  more.setAttribute('appearance', 'bold');
  more.setAttribute('arrow', '');
  more.textContent = link.textContent.trim();
  return more;
};

const buildListItem = (li) => {
  const item = document.createElement('bd-li');
  const copy = document.createElement('bd-p');
  copy.setAttribute('appearance', 'small');
  copy.innerHTML = li.innerHTML;
  item.append(copy);
  return item;
};

const buildList = (list) => {
  const bdList = document.createElement('bd-list');
  bdList.setAttribute('type', list.tagName === 'OL' ? 'ordered' : 'unordered');
  bdList.setAttribute('spacing', 'sm');
  [...list.querySelectorAll(':scope > li')].forEach((li) => bdList.append(buildListItem(li)));
  return bdList;
};

/** A short plain paragraph above the card's heading: the card's tag. */
const getTag = (row) => {
  const heading = row.querySelector(HEADINGS);
  const p = heading?.previousElementSibling;
  if (!p?.matches('p') || p.querySelector('a, picture, [class*="icon-"]')) return null;
  const words = p.textContent.trim();
  if (!words || words.split(/\s+/).length > 4) return null;
  return p;
};

const buildCard = (row, shape) => {
  const card = document.createElement('bd-card');
  const hasList = !!row.querySelector('ul, ol');

  const { icon, picture: iconPicture } = getIcon(row);
  if (icon) card.append(icon);

  const tagSource = getTag(row);
  if (tagSource) {
    const tag = document.createElement('bd-badge');
    tag.setAttribute('appearance', 'fill');
    tag.setAttribute('variant', 'brand');
    tag.setAttribute('size', 'md');
    tag.textContent = tagSource.textContent.trim();
    const head = document.createElement('div');
    head.slot = 'media';
    head.className = 'four-cards__tag';
    head.append(tag);
    card.append(head);
  }

  // one authored heading per line: the lines stay apart
  const titleHtml = [...row.querySelectorAll(HEADINGS)]
    .map((h) => h.innerHTML.trim())
    .filter(Boolean)
    .join('<br>');
  if (titleHtml) {
    // the cards are the items under the section's h2
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', 'h3');
    title.innerHTML = titleHtml;
    card.append(title);
  }

  [...row.querySelectorAll('p, ul, ol')].forEach((p) => {
    if (p === tagSource || p.closest('li')) return;
    if (p.matches('ul, ol')) {
      if (!p.parentElement.closest('ul, ol')) card.append(buildList(p));
      return;
    }
    const picture = p.querySelector('picture');
    if (picture) {
      // without an icon span, the first picture is the icon
      if (picture === iconPicture) return;
      const media = toMedia(picture);
      if (media) card.append(media);
      return;
    }
    if (p.querySelector('[class*="icon-"]') || !p.textContent.trim()) return;

    const link = p.querySelector('a');
    if (link && hasList) {
      const more = buildReadMore(link);
      more.slot = 'actions';
      card.append(more);
      return;
    }
    if (link) {
      const cta = buildCta(link, shape);
      cta.slot = 'actions';
      card.append(cta);
      return;
    }
    const copy = document.createElement('bd-p');
    if (isCaption(p)) copy.setAttribute('appearance', 'caption');
    copy.innerHTML = p.innerHTML;
    card.append(copy);
  });

  return card;
};

const hasMedia = (row) => !!row?.querySelector('picture, img, [class*="icon-"]');

/** A row holding a heading and nothing else: the grid's title. */
const isTitleRow = (row) => !!row?.querySelector(HEADINGS)
  && !hasMedia(row)
  && !row.querySelector('ul, ol')
  && ![...row.querySelectorAll('p')].some((p) => p.textContent.trim());

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  // the section's eyebrow, heading and lead, as bd-section-header: centred, as
  // the cards' section title always was, unless Section Metadata picks a layout
  const header = liftSectionHeader(block, { defaultLayout: 'centered' });

  const section = block.closest('.section');
  const { shape } = section?.dataset || {};
  const centered = section?.classList.contains('centered');
  const blue = block.classList.contains('blue') || section?.classList.contains('blue');

  const rows = [...block.children].filter((row) => row.textContent.trim() || hasMedia(row));
  const titleRow = isTitleRow(rows[0]) ? rows.shift() : null;

  // From md every card is a subgrid of the grid's rows: icon, title, each
  // text or picture row and the CTA line up across the cards.
  const grid = document.createElement('bd-card-grid');
  if (titleRow) {
    // the cards' section title, an h2 in the page outline
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', 'h2');
    title.textContent = titleRow.querySelector(HEADINGS).textContent.trim();
    grid.append(title);
  }
  rows.forEach((row) => {
    const card = buildCard(row, shape);
    if (centered) card.setAttribute('align', 'center');
    if (blue) card.setAttribute('background', 'tint');
    grid.append(card);
  });

  // the section's link-only paragraphs, as CTAs centred under the cards
  const wrappers = [...getSectionContent(section)?.querySelectorAll(':scope > .default-content-wrapper') || []];
  const ctas = wrappers.flatMap((wrapper) => [...wrapper.querySelectorAll('.button-container a')])
    .map((link) => {
      const cta = buildCta(link, shape);
      cta.setAttribute('align', 'center');
      link.closest('.button-container').remove();
      return cta;
    });

  try {
    await load([grid, ...ctas]);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('four-cards: DSN import failed, continuing with native rendering', err);
  }
  block.replaceChildren(grid, ...ctas);
  await header;
  // a wrapper left empty would still take a place in the section's rhythm
  wrappers
    .filter((wrapper) => wrapper.isConnected && !wrapper.children.length)
    .filter((wrapper) => !wrapper.textContent.trim())
    .forEach((wrapper) => wrapper.remove());
}
