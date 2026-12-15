/**
 * Unit tests for the tabs-component block. The `image-left` variant is the
 * design system's tabs: a centred bd-section-header over a bd-tab-group,
 * which Section Metadata `Header Width: full` lets take the column's width.
 * Every other variant is the site's own tabs, unchanged from before the
 * design system. The design system modules are an empty stub in tests
 * (vitest.config.js), so these check the markup the block builds.
 */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import decorate from '../../../blocks/tabs-component/tabs-component.js';
import { decorateButtons } from '../../../scripts/lib-franklin.js';

const render = async (headerWidth = '', variant = 'image-left') => {
  document.body.innerHTML = `
    <main>
      <div class="section" ${headerWidth ? `data-header-width="${headerWidth}"` : ''}>
        <div class="tabs-component-wrapper">
          <div class="tabs-component ${variant} block">
            <div><div><p>Your family</p><h2>Protection for every person in your family.</h2></div></div>
            <div><div><p>Everyone gets protection that fits them.</p></div></div>
            <div><div>Parents</div><div>Kids</div></div>
            <div><div></div><div><h3>Parents</h3><p>Copy.</p><p><strong><a href="/buy">Get protected</a></strong></p></div></div>
            <div><div></div><div><h3>Kids</h3><p>Copy.</p><p><a href="/kids">See more</a></p></div></div>
          </div>
        </div>
      </div>
    </main>`;
  const block = document.querySelector('.tabs-component');
  // as the page does before any block: a bold link becomes a.button.primary
  decorateButtons(document.querySelector('main'));
  await decorate(block);
  return document.querySelector('bd-section-header');
};

describe('tabs-component, the image-left variant (design system)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is centred, at its measure', async () => {
    const header = await render();
    expect(header.getAttribute('layout')).toBe('centered');
    expect(header.hasAttribute('full-width')).toBe(false);
  });

  it('drops the measure with a Header Width: full Section Metadata key', async () => {
    const header = await render('Full');
    expect(header.getAttribute('layout')).toBe('centered');
    expect(header.hasAttribute('full-width')).toBe(true);
  });

  it('puts the picture left of the copy, in the compact look', async () => {
    await render();
    document.querySelectorAll('bd-features-tab').forEach((feature) => {
      expect(feature.hasAttribute('reverse')).toBe(true);
      expect(feature.getAttribute('appearance')).toBe('compact');
    });
  });

  it('takes its section off the legacy tabs\' styles', async () => {
    await render();
    const section = document.querySelector('.section');
    expect(section.classList.contains('tabs-component-container')).toBe(false);
  });

  it('makes a bold link the red accent button and a plain one tertiary', async () => {
    await render();
    const [accent, plain] = document.querySelectorAll('bd-features-tab bd-button');
    expect(accent.getAttribute('appearance')).toBe('accent');
    expect(plain.getAttribute('appearance')).toBe('tertiary');
  });
});

/*
 * Every other variant: the site's own tabs, as the consumer and trusted pages
 * have them. A title of bare bold words, an icon and a label in every tab,
 * and panel rows of [copy] [picture].
 */
const renderLegacy = (variant = '') => {
  const picture = '<picture><img src="/media_1.png" alt=""></picture>';
  document.body.innerHTML = `
    <main>
      <div class="section tabs-component-container">
        <div class="tabs-component-wrapper">
          <div class="tabs-component ${variant} block">
            <div><div><strong>Digital Life Protection</strong></div><div></div></div>
            <div><div></div><div></div></div>
            <div><div>${picture}<strong>Device</strong></div><div>${picture}<strong>Privacy</strong></div></div>
            <div><div><h3>Device copy</h3><ul><li>One.</li></ul></div><div>${picture}</div></div>
            <div><div><h3>Privacy copy</h3><ul><li>Two.</li></ul></div><div>${picture}</div></div>
          </div>
        </div>
      </div>
    </main>`;
  const block = document.querySelector('.tabs-component');
  decorate(block);
  return block;
};

describe('tabs-component, every other variant (legacy)', () => {
  it('builds the site\'s own tabs, not the design system\'s', () => {
    const block = renderLegacy('blue-heading');
    expect(block.querySelector('bd-tab-group')).toBeNull();
    expect(block.querySelector('.title-class').textContent).toBe('Digital Life Protection');
    expect(block.querySelector('.subtitle-class')).not.toBeNull();
    expect(document.querySelector('.section').classList.contains('tabs-component-container')).toBe(true);
  });

  it('makes a button of every tab, the first selected', () => {
    const block = renderLegacy();
    const buttons = [...block.querySelectorAll('.tabs-container .buttons-container button')];
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['Device', 'Privacy']);
    expect(buttons[0].classList.contains('selected')).toBe(true);
  });

  it('shows the first panel, and another on its tab\'s click', () => {
    const block = renderLegacy();
    const [first, second] = block.querySelectorAll('.card-container');
    expect(first.classList.contains('hide')).toBe(false);
    expect(second.classList.contains('hide')).toBe(true);
    block.querySelectorAll('.tabs-container button')[1].click();
    expect(first.classList.contains('hide')).toBe(true);
    expect(second.classList.contains('hide')).toBe(false);
    expect(first.querySelector('.left h3').textContent).toBe('Device copy');
    expect(first.querySelector('.right picture')).not.toBeNull();
  });
});
