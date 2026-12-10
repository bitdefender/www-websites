import { load } from '@repobit/dex-system-design/loader';
import { dsIcon, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * What Omni uses and what it never uses, row by row, on the design system's
 * bd-privacy-table: the Omni page's Privacy by Design table. It sits under the
 * section's header (lifted by the cards that follow it). Authored one row per
 * part, the first cell naming the part:
 *   [columns]  [the first column's header] [the second's, behind a lock]
 *   [row]      [an icon and the event, e.g. :phone: A call from an unknown number]
 *              [its facts, comma-separated, or a list] [what is never used] [a sample of it]
 *   [note]     [the note under the rows]
 *   [label]    [what the table shows, for screen readers]   optional
 * A row's icon is the design system's drawing of that name, else the site's
 * file of it. The sample is drawn blurred: it shows what is not read.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

/* A cell's words without its icon, which holds "undefined" when its file is missing. */
const wordsOf = (cell) => {
  const copy = cell?.cloneNode(true);
  copy?.querySelectorAll('.icon').forEach((icon) => icon.remove());
  return text(copy);
};

const iconName = (cell) => [...(cell?.querySelector('.icon')?.classList || [])]
  .find((cls) => cls.startsWith('icon-'))
  ?.substring(5);

/* The row's icon: the design system's drawing, else the site's file. */
const iconOf = async (cell) => {
  const name = iconName(cell);
  if (!name) return null;
  const icon = await dsIcon(name);
  if (icon) return icon;
  const img = document.createElement('bd-img');
  img.setAttribute('src', `/common/icons/${name}.svg`);
  img.setAttribute('alt', '');
  return img;
};

/* The facts: a list's items, else the cell's words split at commas. */
const factsOf = (cell) => {
  const items = [...(cell?.querySelectorAll('li') || [])].map(text).filter(Boolean);
  if (items.length) return items;
  return text(cell).split(',').map((fact) => fact.trim()).filter(Boolean);
};

const buildRow = async ([eventCell, factsCell, labelCell, sampleCell]) => {
  const row = document.createElement('bd-privacy-table-item');
  const icon = await iconOf(eventCell);
  if (icon) {
    icon.slot = 'icon';
    row.append(icon);
  }
  const title = wordsOf(eventCell);
  if (title) {
    const heading = document.createElement('bd-h');
    heading.slot = 'title';
    heading.setAttribute('as', 'h3');
    heading.textContent = title;
    row.append(heading);
  }
  factsOf(factsCell).forEach((fact) => {
    const tag = document.createElement('bd-tag');
    tag.setAttribute('variant', 'brand');
    tag.textContent = fact;
    row.append(tag);
  });
  if (text(labelCell)) row.append(span('label', text(labelCell)));
  if (text(sampleCell)) row.append(span('sample', text(sampleCell)));
  return row;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);

  const table = document.createElement('bd-privacy-table');
  // on the page column, as the cards under it are
  table.className = 'ds-page-column';
  const rows = [];
  let note = '';

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    if (key === 'columns') {
      const [uses, never] = cells.map(text);
      if (uses) table.append(span('uses', uses));
      if (never) table.append(span('never', never));
    } else if (key === 'row') {
      rows.push(buildRow(cells));
    } else if (key === 'note') {
      note = text(cells[0]);
    } else if (key === 'label' && text(cells[0])) {
      table.setAttribute('label', text(cells[0]));
    }
  });
  table.append(...await Promise.all(rows));
  if (note) table.append(span('footer', note));

  try {
    await load(table);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('privacy-table: DSN import failed, continuing with native rendering', err);
  }
  block.replaceChildren(table);
}
