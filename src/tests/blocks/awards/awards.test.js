/**
 * Unit tests for the awards block's compact and extended variants, which
 * render on the design system's <bd-awards layout="bar">. The fixtures are
 * the /en-us/fragments/awards/ fragments as authored. The design system
 * modules are replaced by an empty module, so these tests check the markup the
 * block builds, not the components' rendering.
 */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';
import { decorateBlocks, decorateSections } from '../../../scripts/lib-franklin.js';

const picture = (alt = '') => `<p><picture><img src="./media.png" alt="${alt}" width="100" height="50"></picture></p>`;

const compact = `
  <div>
    <div class="awards awards-component">
      <div><div>${picture()}<h3>World-class security software</h3></div></div>
      <div><div>We have added 25 new accolades.</div></div>
      <div><div>${picture('PCMag')}${picture('AV-TEST')}${picture()}</div></div>
    </div>
    <div class="section-metadata"><div><div>style</div><div>Wide, awards-compact</div></div></div>
  </div>`;

const extended = `
  <div>
    <div class="awards awards-component">
      <div><div>${picture()}<p><em>You are making a great choice</em></p><h3>World-class security software</h3></div></div>
      <div><div>We have added 25 new accolades.</div></div>
      <div><div>${picture('PCMag')}${picture('AV-TEST')}</div></div>
      <div><div><h3><em>What's our secret?</em></h3><p>The heart of Bitdefender.</p></div></div>
      <div>
        <div><h6><em><span class="icon icon-ai"></span></em></h6><h3>Machine Learning</h3><p>Learns from threats.</p></div>
        <div><h6><em><span class="icon icon-chart"></span></em></h6><h3>Behavioral Analysis</h3><p>Watches behavior.</p></div>
      </div>
    </div>
    <div class="section-metadata"><div><div>style</div><div>logo-cu-text, awards-extended</div></div></div>
  </div>`;

const legacy = `
  <div>
    <div class="awards awards-component vsb">
      <div><div><h3>Plain awards</h3></div></div>
      <div><div>Copy</div></div>
      <div><div>${picture('PCMag')}</div></div>
    </div>
  </div>`;

// the title a bold paragraph beside the icon, a list in the description, one mark
const loose = `
  <div>
    <div class="awards">
      <div><div>${picture()}<p><strong>Award-winning software</strong></p></div></div>
      <div><div><p><strong>Copy</strong></p><ul><li><strong>One</strong></li><li>Two</li></ul></div></div>
      <div><div>${picture('PCMag')}</div></div>
    </div>
  </div>`;

const noMarks = `
  <div>
    <div class="awards awards-component">
      <div><div><h3>No awards</h3></div></div>
      <div><div>Copy</div></div>
    </div>
  </div>`;

const inSlot = (host, slot) => host.querySelector(`:scope > [slot="${slot}"]`);

async function render(html, dataset = {}) {
  document.body.innerHTML = `<main>${html}</main>`;
  const main = document.querySelector('main');
  decorateSections(main);
  decorateBlocks(main);
  const section = main.querySelector('.section');
  Object.assign(section.dataset, dataset);
  const block = main.querySelector('.awards');
  const { default: decorate } = await import('../../../blocks/awards/awards.js');
  await decorate(block);
  return block;
}

describe('awards block', () => {
  beforeEach(() => {
    // decorateIcons fetches each icon's file: none loads here
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('draws the compact variant as a compact-panel bar with capitalized titles', async () => {
    const block = await render(compact);
    const awards = block.querySelector(':scope > bd-awards');
    expect(block.children).toHaveLength(1);
    expect(awards.getAttribute('layout')).toBe('bar');
    expect(awards.getAttribute('appearance')).toBe('compact-panel');
    expect(awards.hasAttribute('capitalize')).toBe(true);
    expect(block.classList.contains('awards-component')).toBe(false);
  });

  it('slots the icon, title, description and a bd-award per mark', async () => {
    const block = await render(compact);
    const awards = block.querySelector(':scope > bd-awards');
    expect(inSlot(awards, 'icon').localName).toBe('bd-img');
    expect(inSlot(awards, 'title').getAttribute('as')).toBe('h3');
    expect(inSlot(awards, 'title').textContent).toBe('World-class security software');
    expect(inSlot(awards, 'description').textContent).toBe('We have added 25 new accolades.');
    expect(inSlot(awards, 'eyebrow')).toBeNull();
    const marks = [...awards.querySelectorAll(':scope > bd-award > bd-img[slot="media"]')];
    expect(marks.map((mark) => mark.getAttribute('alt'))).toEqual(['PCMag', 'AV-TEST', '']);
    expect(marks.every((mark) => mark.getAttribute('fit') === 'contain')).toBe(true);
  });

  it('draws the extended variant as a panel, with its footer heading, paragraph and cards', async () => {
    const block = await render(extended);
    const awards = block.querySelector(':scope > bd-awards');
    expect(awards.getAttribute('appearance')).toBe('panel');
    expect(inSlot(awards, 'eyebrow').textContent).toBe('You are making a great choice');
    expect(awards.querySelectorAll(':scope > bd-award')).toHaveLength(2);

    const footer = [...awards.querySelectorAll(':scope > [slot="footer"]')];
    expect(footer.map((el) => el.localName)).toEqual(['bd-h', 'bd-p', 'bd-card-grid']);
    expect(footer[0].textContent).toBe("What's our secret?");
    expect(footer[2].getAttribute('appearance')).toBe('awards');

    const cards = [...footer[2].querySelectorAll(':scope > bd-card')];
    expect(cards.map((card) => inSlot(card, 'title').textContent))
      .toEqual(['Machine Learning', 'Behavioral Analysis']);
    expect(cards.map((card) => card.querySelector(':scope > bd-p').textContent))
      .toEqual(['Learns from threats.', 'Watches behavior.']);
  });

  it('slots an SVG icon over the picture in the header', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve('<svg viewBox="0 0 1 1"></svg>') })));
    const block = await render(extended.replace(
      `${picture()}<p><em>You are`,
      '<p><span class="icon icon-header-nodes"></span></p><p><em>You are',
    ));
    const icon = inSlot(block.querySelector(':scope > bd-awards'), 'icon');
    expect(icon.localName).toBe('bd-icon');
    expect(icon.getAttribute('name')).toBe('site-header-nodes');
    expect(icon.getAttribute('size')).toBe('3xl');
  });

  it('keeps the emphasized line an eyebrow when the title is left out', async () => {
    const block = await render(extended.replace('<h3>World-class security software</h3>', ''));
    const awards = block.querySelector(':scope > bd-awards');
    expect(inSlot(awards, 'eyebrow').textContent).toBe('You are making a great choice');
    expect(inSlot(awards, 'title')).toBeNull();
  });

  it('puts the authored links in the cards and under them as buttons', async () => {
    const block = await render(extended
      .replace('<p>Learns from threats.</p>', '<p>Learns from threats.</p><p><a href="/learn">Learn more</a></p>')
      .replace('<p>Watches behavior.</p>', '<p><strong><a href="/go">Go</a></strong></p>')
      .replace('</div>\n    </div>\n    <div class="section-metadata">', '</div>\n      <div><div><a href="/all">See all</a></div></div>\n    </div>\n    <div class="section-metadata">'));
    const awards = block.querySelector(':scope > bd-awards');
    const [first, second] = awards.querySelectorAll('bd-card');
    expect(first.querySelector(':scope > bd-p').textContent).toBe('Learns from threats.');
    expect(inSlot(first, 'actions').getAttribute('href')).toBe('/learn');
    expect(second.querySelector(':scope > bd-p')).toBeNull();
    expect(inSlot(second, 'actions').textContent).toBe('Go');
    expect(inSlot(awards, 'footer').localName).not.toBe('bd-button');
    expect(awards.querySelector(':scope > bd-button[slot="footer"]').getAttribute('href')).toBe('/all');
  });

  it('lays more than two cards side by side', async () => {
    const card = '<div><h3>Card</h3><p>Copy</p></div>';
    const block = await render(extended.replace(/<div><h6>[\s\S]*<\/div>\s*<\/div>\s*<\/div>\s*<div class="section-metadata">/, `${card}${card}${card}</div></div></div><div class="section-metadata">`));
    const grid = block.querySelector('bd-card-grid');
    expect(grid.querySelectorAll(':scope > bd-card')).toHaveLength(3);
    expect(grid.getAttribute('appearance')).not.toBe('awards');
    expect([...grid.children].every((child) => child.getAttribute('appearance') === 'awards')).toBe(true);
  });

  it('draws the plain block as a panel, with or without the awards-component class', async () => {
    const block = await render(loose);
    const awards = block.querySelector(':scope > bd-awards');
    expect(awards.getAttribute('appearance')).toBe('panel');
    expect(inSlot(awards, 'icon').localName).toBe('bd-img');
    expect(inSlot(awards, 'title').textContent).toBe('Award-winning software');
    expect(awards.querySelectorAll(':scope > bd-award')).toHaveLength(1);
  });

  it('keeps the description paragraphs and lists, in order', async () => {
    const block = await render(loose);
    const awards = block.querySelector(':scope > bd-awards');
    const description = [...awards.querySelectorAll(':scope > [slot="description"]')];
    expect(description.map((el) => el.localName)).toEqual(['bd-p', 'bd-list']);
    expect(description[0].textContent).toBe('Copy');
    expect([...description[1].querySelectorAll('bd-li')].map((li) => li.textContent))
      .toEqual(['One', 'Two']);
  });

  it('draws a block without awards', async () => {
    const block = await render(noMarks);
    const awards = block.querySelector(':scope > bd-awards');
    expect(awards.querySelectorAll(':scope > bd-award')).toHaveLength(0);
    expect(inSlot(awards, 'title').textContent).toBe('No awards');
    expect(inSlot(awards, 'eyebrow')).toBeNull();
  });

  it('draws quotes-cards on the panel too', async () => {
    const block = await render(loose.replace('class="awards"', 'class="awards quotes-cards"'));
    expect(block.querySelector(':scope > bd-awards')).not.toBeNull();
  });

  it('takes the h4 under the title as the description, as the new design authors it', async () => {
    const block = await render(`
      <div>
        <div class="awards awards-component">
          <div><div>${picture()}<h3>Award-winning software</h3><h4><strong>Copy</strong></h4></div></div>
          <div><div>${picture('PCMag')}${picture('AV-TEST')}</div></div>
        </div>
        <div class="section-metadata"><div><div>style</div><div>new-design</div></div></div>
      </div>`);
    const awards = block.querySelector(':scope > bd-awards');
    expect(inSlot(awards, 'title').textContent).toBe('Award-winning software');
    expect(inSlot(awards, 'description').textContent).toBe('Copy');
    expect(awards.querySelectorAll(':scope > bd-award')).toHaveLength(2);
  });

  it('keeps the authored table for the other variants, and for the SourceForge badges', async () => {
    const plain = await render(legacy);
    expect(plain.querySelector('bd-awards')).toBeNull();
    expect(plain.classList.contains('awards-component')).toBe(true);

    const badges = await render(compact, { dynamicAwards: 'true' });
    expect(badges.querySelector('bd-awards')).toBeNull();
  });
});
