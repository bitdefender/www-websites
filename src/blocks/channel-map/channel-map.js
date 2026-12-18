import { load } from '@repobit/dex-system-design/loader';
import { liftSectionHeader, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * Bitdefender Omni's channel map, on the design system's bd-channel-map: the
 * Omni page's "Every Signal Matters" picture -- ten channels an attack can
 * use to reach you, each a line carrying a signal into one place, you. The
 * section's default content is its header (Section Metadata `Header`).
 * Authored one row per part, the first cell naming the part:
 *   [label]    [the line across the top of the picture; also its accessible name]
 *   [you]      [:icon:] [name] [the line under it]
 *   [channel]  [:icon:] [name] [what it covers]   up to ten, numbered in order
 *   [motion]   [the pause button's name] [the play button's name]   optional
 * An :icon: names one of the site's icons, /common/icons/<name>.svg, drawn
 * in the channel's chip. What a channel covers is drawn in two lines, broken
 * after a comma, else at the space nearest the middle.
 * The signals move on their own, so the picture keeps its pause button (WCAG
 * 2.2.2).
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

/** The site icon an authored :icon: names, for the channel's chip. */
const toIcon = (cell) => {
  const icon = cell?.querySelector('span.icon');
  const name = icon && [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
  if (!name) return null;
  const img = document.createElement('bd-img');
  img.slot = 'icon';
  img.setAttribute('src', `/common/icons/${name}.svg`);
  // the channel's name beside it says what it is
  img.setAttribute('alt', '');
  return img;
};

const buildItem = ([iconCell, titleCell, detailCell], target = false) => {
  const item = document.createElement('bd-channel-map-item');
  if (target) item.toggleAttribute('target', true);
  const icon = target ? null : toIcon(iconCell);
  if (icon) item.append(icon);
  if (text(titleCell)) item.append(span('title', text(titleCell)));
  if (text(detailCell)) item.append(document.createTextNode(text(detailCell)));
  return item;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  await liftSectionHeader(block);

  const map = document.createElement('bd-channel-map');
  map.setAttribute('pause-label', 'Pause animation');
  map.setAttribute('play-label', 'Play animation');

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    if (key === 'label' || key === 'caption') {
      map.setAttribute('label', text(cells[0]));
      map.append(span('caption', text(cells[0])));
    } else if (key === 'you') map.append(buildItem(cells, true));
    else if (key === 'channel') map.append(buildItem(cells));
    else if (key === 'motion') {
      if (text(cells[0])) map.setAttribute('pause-label', text(cells[0]));
      if (text(cells[1])) map.setAttribute('play-label', text(cells[1]));
    }
  });

  try {
    await load(map);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('channel-map: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(map);
}
