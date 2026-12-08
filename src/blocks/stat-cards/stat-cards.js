import { load } from '@repobit/dex-system-design/loader';
import { getSectionContent, liftSectionHeader, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * Figures about a threat, on the design system's bd-stat (variant="warning"),
 * beside the section's copy: the Solutions Refresh "How attacks reach you"
 * band. Authored one figure a row:
 *   [value] [caption] [chart, optional]
 * The chart cell names the stages a bd-fan-chart draws, as `fan: 1, 5, 35, 105`.
 * Its origin is the attacker, unless the cell holds another icon (`:name:`),
 * named after one of the design system's drawings.
 * A row of one cell is a footnote under the figures (the sources).
 *
 * The section's default content -- its eyebrow, heading, lead and any copy
 * after them -- becomes the start column; the figures the end column from lg.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

/** A tile's words: a span in one of bd-stat's slots, keeping the authored bold. */
const slotted = (slot, cell) => {
  const span = document.createElement('span');
  span.slot = slot;
  const source = cell.querySelector('p') ? [...cell.querySelectorAll('p')] : [cell];
  span.append(...source.flatMap((p, i) => [...(i ? [document.createTextNode(' ')] : []), ...p.childNodes]));
  return span;
};

const fanStages = (cell) => {
  const match = text(cell).match(/^fan\s*:\s*(.+)$/i);
  return match ? match[1] : '';
};

/* The origin's mark: an icon authored in the chart cell, else the attacker. */
const originIcon = (cell) => {
  const authored = [...(cell.querySelector('.icon')?.classList || [])]
    .find((name) => name.startsWith('icon-'))?.slice('icon-'.length);
  const icon = document.createElement('bd-icon');
  icon.slot = 'icon';
  icon.setAttribute('name', authored || 'attacker');
  icon.setAttribute('size', 'sm');
  return icon;
};

const buildStat = (row) => {
  const [valueCell, captionCell, chartCell] = row.children;
  const stat = document.createElement('bd-stat');
  stat.setAttribute('variant', 'warning');
  const value = document.createElement('span');
  value.slot = 'value';
  value.textContent = text(valueCell);
  stat.append(value);

  const stages = chartCell && fanStages(chartCell);
  if (stages) {
    const chart = document.createElement('bd-fan-chart');
    chart.slot = 'media';
    chart.setAttribute('stages', stages);
    chart.append(originIcon(chartCell));
    stat.append(chart);
  }
  if (captionCell && text(captionCell)) stat.append(slotted('caption', captionCell));
  return stat;
};

const buildFootnote = (row) => {
  const note = document.createElement('bd-p');
  note.setAttribute('appearance', 'xsmall');
  note.setAttribute('color', 'muted');
  note.append(...(row.querySelector('p') || row.firstElementChild).childNodes);
  return note;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  const header = await liftSectionHeader(block);
  const section = block.closest('.section');
  const copy = getSectionContent(section)?.querySelector(':scope > .default-content-wrapper');

  const layout = document.createElement('bd-grid');
  ['cols', 'cols-sm', 'cols-md', 'cols-lg'].forEach((name, i) => layout.setAttribute(name, ['1', '1', '1', '2'][i]));
  layout.setAttribute('gap', 'lg');
  // the design system's page column (styles.css)
  layout.className = 'stat-cards-column ds-page-column';

  const start = document.createElement('div');
  start.className = 'stat-cards-copy';
  // the section's own copy: the lifted header and the paragraphs after it
  if (copy && (header || copy.textContent.trim())) {
    [...copy.children].forEach((el) => {
      if (el.matches('p') && !el.closest('bd-section-header')) {
        const p = document.createElement('bd-p');
        p.append(...el.childNodes);
        el.replaceWith(p);
      }
    });
    start.append(...copy.childNodes);
    copy.remove();
  }

  const end = document.createElement('div');
  end.className = 'stat-cards-figures';
  [...block.children].forEach((row) => {
    end.append(row.children.length > 1 ? buildStat(row) : buildFootnote(row));
  });

  if (start.childNodes.length) layout.append(start);
  layout.append(end);

  try {
    await load(layout);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('stat-cards: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(layout);
}
