import { load } from '@repobit/dex-system-design/loader';
import { wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * An attack as Omni stores it, on the design system's bd-attack-pattern: the
 * Omni page's "How It Works" pattern. It sits under the section's header
 * (lifted by the cards that follow it). Authored one row per part, the first
 * cell naming the part:
 *   [step]     [number] [what happens] [what it looks like]
 *   [window]   [the time the next step is allowed]   between two steps
 *   [next]     [eyebrow] [what happens] [what it looks like]   the likely next step
 *   [link]     [from–to, e.g. 02–03] [what carries between them]
 *   [caption]  [the note under the pattern]
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

const buildStep = ([eyebrow, title, description], next = false) => {
  const step = document.createElement('bd-attack-pattern-step');
  if (next) step.toggleAttribute('next', true);
  if (eyebrow) step.append(span('eyebrow', eyebrow));
  if (title) {
    const heading = document.createElement('bd-h');
    heading.slot = 'title';
    heading.setAttribute('as', 'h3');
    heading.textContent = title;
    step.append(heading);
  }
  if (description) step.append(document.createTextNode(description));
  return step;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);

  const pattern = document.createElement('bd-attack-pattern');
  const steps = [];
  let caption = '';
  const links = [];

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    const values = cells.map(text);
    if (key === 'step' || key === 'next') {
      const step = buildStep(values, key === 'next');
      steps.push(step);
      pattern.append(step);
    } else if (key === 'window' && steps.length && values[0]) {
      // the time the next step is allowed: drawn over the line out of the step before it
      steps[steps.length - 1].append(span('label', values[0]));
    } else if (key === 'link') links.push(values);
    else if (key === 'caption') [caption] = values;
  });

  // a link names the steps it joins by number; it is drawn from the first of them
  links.forEach(([range, words]) => {
    const from = Number.parseInt(range, 10);
    const step = steps[from - 1];
    if (step && words) step.append(span('hint', words));
  });
  if (caption) pattern.append(span('caption', caption));

  try {
    await load(pattern);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('attack-pattern: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(pattern);
}
