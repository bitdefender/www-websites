import { load } from '@repobit/dex-system-design/loader';
import { liftSectionHeader, setImageSources, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * The Omni page's "Stop the Attack Before It Does Harm", composed from the
 * design system: a dark bd-showcase band -- the section's header and its
 * points in the copy column, Omni's Early Warning notice (bd-early-warning)
 * and its caption in the end column, and Omni's globe (bd-omni-globe
 * layout="backdrop") behind the whole band in the showcase's `backdrop`.
 * The design system draws all of it; this block only maps the authored rows.
 * The section's default content (eyebrow, heading) is the header. Authored
 * one row per part, the first cell naming the part:
 *   [point]    [<strong>lead.</strong> text]   the points, one under the other
 *   [notice]   [app name] [day] [:icon:, optional: the Bitdefender app mark]
 *   [title]    [the notice's headline]
 *   [field]    [label] [value]   the first is the one the notice leads with
 *   [caption]  [the line under the notice]
 *   [picture]  [an image]   optional: a still in place of the globe
 *   [motion]   [pause label] [play label]   optional: the globe's button
 * The band is dark whatever the section's theme (bd-showcase
 * background="dark"); Section Metadata `Theme: dark` is taken off the
 * section, so the page's ground stays round it.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

const toIcon = (cell) => {
  const icon = cell?.querySelector('span.icon');
  const name = icon && [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
  if (!name) return null;
  const img = document.createElement('bd-img');
  img.slot = 'icon';
  img.setAttribute('src', `/common/icons/${name}.svg`);
  // the app's name beside it says what it is
  img.setAttribute('alt', '');
  return img;
};

// the notice's mark when none is authored: the Bitdefender app's, as Figma draws it
const appMark = () => {
  const img = document.createElement('bd-img');
  img.slot = 'icon';
  img.setAttribute('src', '/_src/icons/bitdefender-app.svg');
  img.setAttribute('alt', '');
  return img;
};

const toPoint = (cell) => {
  const point = document.createElement('bd-p');
  point.setAttribute('appearance', 'large');
  const source = cell.querySelector('p') || cell;
  point.append(...source.childNodes);
  return point;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  const header = await liftSectionHeader(block);
  const section = block.closest('.section');

  const showcase = document.createElement('bd-showcase');
  showcase.setAttribute('background', 'dark');
  if (section?.dataset.theme === 'dark') delete section.dataset.theme;

  // the section's header heads the copy column
  if (header) {
    const wrapper = header.parentElement;
    if (header.id) showcase.id = header.id;
    showcase.append(header);
    // an empty wrapper would still take a place in the section's rhythm
    if (wrapper?.matches('.default-content-wrapper') && !wrapper.children.length) wrapper.remove();
  }

  // the points, one under the other, 16 apart
  const points = document.createElement('bd-grid');
  ['cols', 'cols-md', 'cols-lg'].forEach((name) => points.setAttribute(name, '1'));
  points.setAttribute('gap', 'sm');

  const notice = document.createElement('bd-early-warning');
  notice.slot = 'media';
  let backdrop = null;
  let fields = 0;
  let motion = ['Pause animation', 'Play animation'];

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    const [a, b] = cells.map(text);
    if (key === 'point' && cells[0]) points.append(toPoint(cells[0]));
    else if (key === 'notice') {
      notice.append(toIcon(cells[2]) || toIcon(cells[0]) || appMark());
      if (a) notice.append(span('eyebrow', a));
      if (b) notice.append(span('end', b));
    } else if (key === 'title') {
      const title = document.createElement('bd-h');
      title.slot = 'title';
      title.setAttribute('as', 'h3');
      title.textContent = a;
      notice.append(title);
    } else if (key === 'field') {
      const item = document.createElement('bd-early-warning-item');
      if (fields === 0) item.toggleAttribute('lead', true);
      fields += 1;
      if (a) item.append(span('label', a));
      if (b) item.append(document.createTextNode(b));
      notice.append(item);
    } else if (key === 'caption' && a) notice.append(span('caption', a));
    else if (key === 'motion') motion = [a || motion[0], b || motion[1]];
    else if (key === 'picture') {
      const img = cells[0]?.querySelector('picture img, img');
      if (img) {
        backdrop = document.createElement('bd-img');
        setImageSources(img, backdrop);
        backdrop.setAttribute('alt', '');
        backdrop.setAttribute('loading', 'lazy');
      }
    }
  });

  if (points.children.length) showcase.append(points);
  showcase.append(notice);

  // behind the band: the authored still, or Omni's globe with its pause button
  if (!backdrop) {
    backdrop = document.createElement('bd-omni-globe');
    backdrop.setAttribute('layout', 'backdrop');
    backdrop.setAttribute('pause-label', motion[0]);
    backdrop.setAttribute('play-label', motion[1]);
  }
  backdrop.slot = 'backdrop';
  showcase.append(backdrop);

  try {
    await load(showcase);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('early-warning: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(showcase);
}
