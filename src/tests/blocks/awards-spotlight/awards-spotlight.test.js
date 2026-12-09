/**
 * Unit tests for the awards-spotlight block: the Proven section's carousel on
 * the design system's <bd-awards layout="spotlight">, under the section header,
 * with the section's two button links as primary bd-buttons. The fixture is
 * section 5 as authored on /en-us/. The design system modules are replaced by
 * an empty module, so these tests check the markup the block builds, not the
 * components' rendering.
 */
import {
  afterAll, beforeAll, describe, expect, it, vi,
} from 'vitest';

import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';
import {
  decorateBlocks, decorateButtons, decorateSections,
} from '../../../scripts/lib-franklin.js';

// eslint-disable-next-line no-underscore-dangle
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// what a component's named slot holds, among its own children
const inSlot = (host, slot) => host.querySelector(`:scope > [slot="${slot}"]`);

// the default slot's text: the host's own text nodes
const defaultText = (host) => [...host.childNodes]
  .filter((node) => node.nodeType === Node.TEXT_NODE)
  .map((node) => node.textContent)
  .join('')
  .trim();

async function renderFixture() {
  const html = await readFile(path.join(__dirname, 'awards-spotlight.mock.html'), 'utf-8');
  document.body.innerHTML = `<main>${html}</main>`;
  const main = document.querySelector('main');

  decorateButtons(main);
  decorateSections(main);
  decorateBlocks(main);

  const block = main.querySelector('.awards-spotlight');
  const { default: decorate } = await import('../../../blocks/awards-spotlight/awards-spotlight.js');
  await decorate(block);
  return block;
}

describe('awards-spotlight block', () => {
  let block;
  let section;
  let spotlight;

  beforeAll(async () => {
    block = await renderFixture();
    section = block.closest('.section');
    spotlight = block.querySelector(':scope > bd-awards[layout="spotlight"]');
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  it('replaces the authored rows with one autoplaying spotlight bd-awards', () => {
    expect(block.children).toHaveLength(1);
    expect(spotlight.hasAttribute('autoplay')).toBe(true);
  });

  it('names the carousel and its dots, and leaves the slide time to the carousel', () => {
    expect(spotlight.getAttribute('label')).toBe('Awards and recognition');
    expect(spotlight.getAttribute('item-label')).toBe('Go to award');
    expect(spotlight.hasAttribute('autoplay-delay')).toBe(false);
  });

  it('puts the section on the design system rhythm', () => {
    expect(section.querySelector(':scope > bd-section').contains(block)).toBe(true);
  });

  it('builds an award per row: title, body and its mark at the drawn size', () => {
    const awards = [...spotlight.children];
    expect(awards.every((award) => award.localName === 'bd-award')).toBe(true);
    expect(awards.map((award) => inSlot(award, 'title').textContent)).toEqual([
      'A Visionary',
      'Among PCMag’s 25 Best Tech Brands for 2026',
      'A Major Player in MDR',
      'Leadership in Best Protection & Performance',
      'An industry record for cybersecurity Product of the Year',
    ]);
    expect(awards.map((award) => inSlot(award, 'title').getAttribute('as')))
      .toEqual(['h3', 'h3', 'h3', 'h3', 'h3']);
    // the award draws its title: no size or ink of the page's
    awards.forEach((award) => {
      ['visual-level', 'color', 'font-weight']
        .forEach((name) => expect(inSlot(award, 'title').hasAttribute(name)).toBe(false));
    });
    const [gartner] = awards;
    expect(defaultText(gartner)).toMatch(/^Bitdefender received a dual recognition from Gartner/);
    const logo = inSlot(gartner, 'media');
    expect(logo.localName).toBe('bd-img');
    expect(logo.getAttribute('src')).toContain('media_1e3210734fd12b3efe349f02aa23bbc7476b2bf79');
    expect(logo.getAttribute('fit')).toBe('contain');
    // exported at 240 x 202, drawn at 160 wide
    expect([logo.getAttribute('width'), logo.getAttribute('height')]).toEqual(['160', '135']);
  });

  it('lifts the section header, centred as every frame draws it', () => {
    const header = section.querySelector(':scope > bd-section > .default-content-wrapper > bd-section-header');
    expect(header.getAttribute('layout')).toBe('centered');
    const title = inSlot(header, 'title');
    expect(title.localName).toBe('bd-h');
    expect(title.getAttribute('as')).toBe('h2');
    expect(title.textContent).toBe('Proven by Independent Testing and Industry Analysts');
    const description = inSlot(header, 'description');
    expect(description.localName).toBe('bd-p');
    expect(description.textContent).toMatch(/^Independent analysts/);
  });

  it('turns the section button links into primary DS buttons in the header\'s actions', () => {
    const wrapper = section.querySelector(':scope > bd-section > .default-content-wrapper');
    const header = wrapper.querySelector(':scope > bd-section-header');
    const buttons = [...header.querySelectorAll(':scope > bd-button[slot="actions"]')];
    expect(buttons.map((button) => [button.textContent, button.getAttribute('appearance')])).toEqual([
      ['Consumer Recognition', 'primary'],
      ['Enterprise Recognition', 'primary'],
    ]);
    expect(buttons[0].getAttribute('href')).toBe('https://www.bitdefender.com/en-us/consumer/awards/');
    expect(wrapper.querySelector('.button-container')).toBeNull();
  });
});

/* The super-app page's Trusted by Experts awards: a heading, the words in more
   than one paragraph, with bold, italics and line breaks, and the mark. */
describe('awards-spotlight block, an award in several paragraphs', () => {
  let award;

  beforeAll(async () => {
    document.body.innerHTML = `<main><div>
      <div class="awards-spotlight"><div><div>
        <h3>Bitdefender stopped every fake</h3>
        <p>For every brand we impersonated, <strong>we also tested the real website</strong>.</p>
        <p><br><em>Artifact Security</em><br>September 2026</p>
        <p><picture><img src="./media_artifact.png" alt="Artifact Security" width="150" height="285"></picture></p>
      </div></div></div>
    </div></main>`;
    const main = document.querySelector('main');
    decorateSections(main);
    decorateBlocks(main);
    const block = main.querySelector('.awards-spotlight');
    const { default: decorate } = await import('../../../blocks/awards-spotlight/awards-spotlight.js');
    await decorate(block);
    award = block.querySelector('bd-award');
  });

  it('makes each paragraph a bd-p, keeping its bold, italics and line breaks', () => {
    const paragraphs = [...award.querySelectorAll(':scope > bd-p')];
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0].querySelector('strong').textContent).toBe('we also tested the real website');
    expect(paragraphs[1].innerHTML).toBe('<br><em>Artifact Security</em><br>September 2026');
    // no caption: every paragraph is the award's words
    expect(inSlot(award, 'caption')).toBeNull();
    expect(defaultText(award)).toBe('');
    expect(inSlot(award, 'title').textContent).toBe('Bitdefender stopped every fake');
    expect(inSlot(award, 'media').getAttribute('alt')).toBe('Artifact Security');
  });
});
