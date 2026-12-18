import { load } from '@repobit/dex-system-design/loader';
import { wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * Bitdefender Omni reading one attack in five steps, on the design system's
 * bd-attack-sequence: three events on two devices, joined, recognized, the
 * likely next step anticipated and blocked with one message. It sits under
 * the section's header and cards. Authored one row per part, the first cell
 * naming the part:
 *   [label]    [the eyebrow over the picture]
 *   [title]    [the picture's title]
 *   [legend]   [the solid line's name] [the dashed line's name]
 *   [phase]    [name] [its note, optional]   five, in order
 *   [you]      [name] [the line under it]
 *   [event]    [time, HH:MM] [channel] [what happened] [status] [device]   three; the last is now
 *   [next]     [eyebrow] [channel] [what it is] [status] [what Omni does]
 *   [message]  [its label] [the message; the last phase's note unless that phase has one]
 *   [caption]  [the note under the picture]
 *   [motion]   [the pause button's name] [the play button's name]   optional
 * The minutes between the events' times place them on the picture's axis.
 * The sequence plays on its own once in view, so it keeps its pause button
 * (WCAG 2.2.2).
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const span = (slot, value) => {
  const el = document.createElement('span');
  el.slot = slot;
  el.textContent = value;
  return el;
};

/** A step: its main words, and its named parts. */
const buildStep = (kind, words, parts = {}) => {
  const step = document.createElement('bd-attack-sequence-step');
  step.setAttribute('kind', kind);
  Object.entries(parts).forEach(([slot, value]) => {
    if (value && (slot === 'eyebrow' || slot === 'label')) step.append(span(slot, value));
  });
  if (words) step.append(document.createTextNode(words));
  Object.entries(parts).forEach(([slot, value]) => {
    if (value && slot !== 'eyebrow' && slot !== 'label') step.append(span(slot, value));
  });
  return step;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);

  const sequence = document.createElement('bd-attack-sequence');
  sequence.setAttribute('pause-label', 'Pause animation');
  sequence.setAttribute('play-label', 'Play animation');
  sequence.setAttribute('steps-label', 'Steps');

  let caption = '';
  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = text(keyCell).toLowerCase();
    const [a, b, c, d, e] = cells.map(text);
    if (key === 'label') sequence.append(span('eyebrow', a));
    else if (key === 'title') {
      sequence.append(span('title', a));
      sequence.setAttribute('label', a);
    } else if (key === 'legend') {
      if (a) sequence.append(span('start', a));
      if (b) sequence.append(span('end', b));
    } else if (key === 'phase') sequence.append(buildStep('phase', a, { description: b }));
    else if (key === 'you') sequence.append(buildStep('you', a, { description: b }));
    else if (key === 'event') {
      sequence.append(buildStep('event', c, {
        eyebrow: a, label: b, description: d, caption: e,
      }));
    } else if (key === 'next') {
      sequence.append(buildStep('next', c, {
        eyebrow: a, label: b, description: d, caption: e,
      }));
    } else if (key === 'message') sequence.append(buildStep('message', b, { label: a }));
    else if (key === 'caption') caption = a;
    else if (key === 'motion') {
      if (a) sequence.setAttribute('pause-label', a);
      if (b) sequence.setAttribute('play-label', b);
    }
  });
  if (caption) sequence.append(span('caption', caption));

  try {
    await load(sequence);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('attack-sequence: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(sequence);
}
