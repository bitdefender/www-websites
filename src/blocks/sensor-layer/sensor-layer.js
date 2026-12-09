import { load } from '@repobit/dex-system-design/loader';
import { getSectionContent, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * Bitdefender Omni's sensor layer, on the design system's bd-sensor-layer:
 * the Solutions Refresh "A new way to protect you" band -- the Omni Sensor
 * Layer picture (one attack meeting four protections round you), the
 * section's header above it, and the three chapter cards. The section's
 * default content is the header: the paragraph above the heading is the
 * badge, the heading the title, the paragraphs after it the description (a
 * paragraph that is all bold is set in the brand's ink). Authored one row
 * per part, the first cell naming the part:
 *   [label]     [what the picture shows, in words: its accessible name]
 *   [you]       [picture] [name]
 *   [hub]       [Omni's word]
 *   [attacker]  [the attackers' label]
 *   [sensor]    [name] [short name] [what it saw]   four, clockwise from the top left
 *   [threat]    [what reaches it] [its words once blocked]   four, in the sensors' order
 *   [notice]    [app name] [time] [headline] [description]   three, one per chapter: the
 *               rest state (and the first chapter's), the one shown while Omni blocks the
 *               attack (the second's), then the alert (the third's); with two, the rest
 *               state stays up through the second chapter
 *   [item]      [:icon:] [heading, paragraph, footer paragraph]
 * An :icon: names one of the site's icons, /common/icons/<name>.svg, as
 * four-cards' icons do.
 * The picture plays without a pause button, as the site's marquees do. The
 * band's dark ground is the section's: Section Metadata `Theme: dark`.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

/** The site icon an authored :icon: names, in the given slot. */
const toIcon = (cell, slot = 'icon') => {
  const span = cell?.querySelector('span.icon');
  const name = span && [...span.classList].find((c) => c.startsWith('icon-'))?.slice(5);
  if (!name) return null;
  const icon = document.createElement('bd-img');
  icon.slot = slot;
  icon.setAttribute('src', `/common/icons/${name}.svg`);
  // the title beside it says what the card is about
  icon.setAttribute('alt', '');
  return icon;
};

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

/** A node of the picture: its own words, and its named parts. */
const buildNode = (kind, words, parts = {}, media = null) => {
  const node = document.createElement('bd-sensor-layer-node');
  node.setAttribute('kind', kind);
  if (media) node.append(media);
  if (words) node.append(document.createTextNode(words));
  Object.entries(parts).forEach(([slot, value]) => value && node.append(span(slot, value)));
  return node;
};

const youMedia = (cell) => {
  const img = cell?.querySelector('picture img, img');
  if (!img) return null;
  const media = document.createElement('img');
  media.slot = 'media';
  media.src = img.currentSrc || img.src;
  // the pill under the photo says who it is
  media.alt = '';
  return media;
};

const buildNotice = ([eyebrowCell, endCell, headlineCell, descriptionCell]) => {
  const notice = document.createElement('bd-sensor-layer-notice');
  if (text(eyebrowCell)) notice.append(span('eyebrow', text(eyebrowCell)));
  if (text(endCell)) notice.append(span('end', text(endCell)));
  if (text(headlineCell)) notice.append(document.createTextNode(text(headlineCell)));
  if (text(descriptionCell)) notice.append(span('description', text(descriptionCell)));
  return notice;
};

const buildItem = ([iconCell, copyCell]) => {
  const item = document.createElement('bd-sensor-layer-item');
  const icon = toIcon(iconCell);
  if (icon) item.append(icon);
  const heading = copyCell?.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', heading.tagName.toLowerCase());
    title.textContent = text(heading);
    item.append(title);
  }
  const paragraphs = [...(copyCell?.querySelectorAll('p') || [])].filter((p) => text(p) && !p.querySelector('.icon'));
  // the last paragraph is the footer when there is more than one: the proof under the claim
  const footer = paragraphs.length > 1 ? paragraphs.pop() : null;
  paragraphs.forEach((p) => {
    const description = document.createElement('bd-p');
    description.slot = 'description';
    description.append(...p.childNodes);
    item.append(description);
  });
  if (footer) {
    const el = document.createElement('span');
    el.slot = 'footer';
    el.append(...footer.childNodes);
    item.append(el);
  }
  return item;
};

/** The section's copy, into the layer's own badge, title and description. */
const takeHeader = (block, layer) => {
  const wrapper = getSectionContent(block.closest('.section'))?.querySelector(':scope > .default-content-wrapper');
  const heading = wrapper?.querySelector('h1, h2, h3');
  if (!heading) return;
  const before = heading.previousElementSibling;
  if (before?.matches('p') && text(before)) {
    const badge = document.createElement('bd-badge');
    badge.slot = 'badge';
    badge.setAttribute('appearance', 'fill');
    badge.setAttribute('variant', 'brand');
    badge.setAttribute('size', 'lg');
    badge.textContent = text(before);
    layer.append(badge);
  }
  const title = document.createElement('bd-h');
  title.slot = 'title';
  title.setAttribute('as', heading.tagName.toLowerCase());
  title.textContent = text(heading);
  if (heading.id) layer.id = heading.id;
  layer.append(title);

  let next = heading.nextElementSibling;
  while (next) {
    if (next.matches('p') && text(next)) {
      const description = document.createElement('bd-p');
      description.slot = 'description';
      const bold = next.children.length === 1 && next.firstElementChild.matches('strong, b')
        && text(next.firstElementChild) === text(next);
      if (bold) {
        description.setAttribute('font-weight', 'bold');
        description.textContent = text(next);
      } else {
        description.append(...next.childNodes);
      }
      layer.append(description);
    }
    next = next.nextElementSibling;
  }
  wrapper.remove();
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  const layer = document.createElement('bd-sensor-layer');
  layer.toggleAttribute('without-pause-button', true);
  takeHeader(block, layer);

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    const [a, b, c] = cells.map(text);
    if (key === 'label') layer.setAttribute('label', a);
    else if (key === 'you') layer.append(buildNode('you', b, {}, youMedia(cells[0])));
    else if (key === 'hub' || key === 'attacker') layer.append(buildNode(key, a));
    else if (key === 'sensor') layer.append(buildNode('sensor', a, { label: b, caption: c }));
    else if (key === 'threat') layer.append(buildNode('threat', a, { caption: b }));
    else if (key === 'notice') layer.append(buildNotice(cells));
    else if (key === 'item') layer.append(buildItem(cells));
  });

  try {
    await load(layer);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('sensor-layer: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(layer);
}
