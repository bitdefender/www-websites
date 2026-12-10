import { load } from '@repobit/dex-system-design/loader';
import { liftSectionHeader, setImageSources, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * The Omni page's "Stop the Attack Before It Does Harm": a rounded dark band
 * in the page column -- the section's header and its points at the start,
 * Omni's Early Warning notice (the design system's bd-early-warning) and its
 * caption at the end. The section's default content (eyebrow, heading) is
 * the header. Authored one row per part, the first cell naming the part:
 *   [point]    [<strong>lead.</strong> text]   the points, two across from md
 *   [notice]   [app name] [day] [:icon:, optional: the Bitdefender app mark]
 *   [title]    [the notice's headline]
 *   [field]    [label] [value]   the first is the one the notice leads with
 *   [caption]  [the line under the notice]
 *   [picture]  [an image]   optional: a still in place of the globe
 *   [motion]   [pause label] [play label]   optional: the globe's button
 * Behind the band turns Omni's globe (the design system's bd-omni-globe,
 * layout="backdrop"), with a pause button; an authored picture replaces it.
 * The band is dark whatever the section's theme; Section Metadata
 * `Theme: dark` is moved from the section onto it, so the page's ground stays
 * round it.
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

  const notice = document.createElement('bd-early-warning');
  const points = document.createElement('div');
  points.className = 'early-warning-points';
  let caption = '';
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
    } else if (key === 'caption') caption = a;
    else if (key === 'motion') motion = [a || motion[0], b || motion[1]];
    else if (key === 'picture') {
      const img = cells[0]?.querySelector('picture img, img');
      if (img) {
        backdrop = document.createElement('bd-img');
        setImageSources(img, backdrop);
        backdrop.setAttribute('alt', '');
        backdrop.setAttribute('loading', 'lazy');
        backdrop.className = 'early-warning-backdrop';
      }
    }
  });

  const copy = document.createElement('div');
  copy.className = 'early-warning-copy';
  if (header) {
    const wrapper = header.parentElement;
    copy.append(header);
    // an empty wrapper would still take a place in the section's rhythm
    if (wrapper?.matches('.default-content-wrapper') && !wrapper.children.length) wrapper.remove();
  }
  if (points.children.length) copy.append(points);

  const example = document.createElement('figure');
  example.className = 'early-warning-example';
  example.append(notice);
  if (caption) {
    const figcaption = document.createElement('figcaption');
    const line = document.createElement('bd-p');
    line.setAttribute('appearance', 'small');
    line.textContent = caption;
    figcaption.append(line);
    example.append(figcaption);
  }

  const band = document.createElement('div');
  band.className = 'early-warning-band';
  band.dataset.theme = 'dark';
  if (section?.dataset.theme === 'dark') delete section.dataset.theme;
  if (backdrop) band.append(backdrop);
  else {
    const globe = document.createElement('bd-omni-globe');
    globe.setAttribute('layout', 'backdrop');
    globe.setAttribute('pause-label', motion[0]);
    globe.setAttribute('play-label', motion[1]);
    band.append(globe);
  }
  band.append(copy, example);

  const column = document.createElement('div');
  // the design system's page column (styles.css)
  column.className = 'ds-page-column';
  column.append(band);

  try {
    await load(column);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('early-warning: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(column);
}
