import { load } from '@repobit/dex-system-design/loader';
import { wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * An attack as Omni stores it, on the design system's bd-attack-pattern: the
 * Omni page's "How It Works" pattern. It sits under the section's header
 * (lifted by the cards that follow it). Authored one row per part, the first
 * cell naming the part:
 *   [step]     [number] [what happens] [what it looks like]
 *   [window]   [the time the next step is allowed] [the same in hours, e.g. 6]   between two steps
 *   [next]     [eyebrow] [what happens] [what it looks like]   the likely next step
 *   [link]     [from–to, e.g. 02–03] [what carries between them]
 *   [caption]  [the note under the pattern]
 * Section Metadata style `timeline` draws the same steps on an hour grid, and
 * plays it once in view (with a pause button, WCAG 2.2.2). It reads, beside
 * the rows above:
 *   [hours]    [the hour axis's name, e.g. Hours] [one hour's, e.g. Hour]
 *   [total]    [the span under the track, e.g. 9 hours at most, from the ad to the link]
 *   [label]    [what the picture shows, for screen readers]   optional
 *   [motion]   [the pause button's name] [the play button's name]   optional
 * A window's hours are its bar's length on the grid; with no hours cell they
 * are read from the first number in its words.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

/* A window's hours: the authored cell, else the first number in its words. */
const hoursOf = (cell, words) => {
  const n = Number.parseFloat((cell || words || '').replace(',', '.').match(/\d+(\.\d+)?/)?.[0]);
  return Number.isFinite(n) && n > 0 ? n : 0;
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

  const section = block.closest('.section');
  const timeline = section?.classList.contains('timeline') || block.classList.contains('timeline');
  const pattern = document.createElement('bd-attack-pattern');
  if (timeline) {
    pattern.setAttribute('appearance', 'timeline');
    pattern.setAttribute('pause-label', 'Pause animation');
    pattern.setAttribute('play-label', 'Play animation');
  }
  const steps = [];
  let caption = '';
  const links = [];
  const extras = [];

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
      const step = steps[steps.length - 1];
      step.append(span('label', values[0]));
      const hours = hoursOf(values[1], values[0]);
      if (hours) step.setAttribute('hours', String(hours));
    } else if (key === 'link') links.push(values);
    else if (key === 'caption') [caption] = values;
    else if (key === 'hours') {
      if (values[0]) extras.push(span('axis', values[0]));
      if (values[1]) extras.push(span('hour', values[1]));
    } else if (key === 'total' && values[0]) extras.push(span('total', values[0]));
    else if (key === 'label' && values[0]) pattern.setAttribute('label', values[0]);
    else if (key === 'motion') {
      if (values[0]) pattern.setAttribute('pause-label', values[0]);
      if (values[1]) pattern.setAttribute('play-label', values[1]);
    }
  });

  // a link names the steps it joins by number; it is drawn from the first of them
  links.forEach(([range, words]) => {
    const from = Number.parseInt(range, 10);
    const step = steps[from - 1];
    if (step && words) step.append(span('hint', words));
  });
  pattern.append(...extras);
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
