/**
 * Unit tests for the tabs-component block's header: a centred
 * bd-section-header over the tab group, which Section Metadata
 * `Header Width: full` lets take the column's width. The design system
 * modules are an empty stub in tests (vitest.config.js), so these check the
 * markup the block builds.
 */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import decorate from '../../../blocks/tabs-component/tabs-component.js';
import { decorateButtons } from '../../../scripts/lib-franklin.js';

const render = async (headerWidth = '', variant = '') => {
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

describe('tabs-component header', () => {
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

  it('puts the picture right of the copy, and left in the compact look with the image-left variant', async () => {
    await render();
    const plain = document.querySelector('bd-features-tab');
    expect(plain.hasAttribute('reverse')).toBe(false);
    expect(plain.hasAttribute('appearance')).toBe(false);
    await render('', 'image-left');
    document.querySelectorAll('bd-features-tab').forEach((feature) => {
      expect(feature.hasAttribute('reverse')).toBe(true);
      expect(feature.getAttribute('appearance')).toBe('compact');
    });
  });

  it('makes a bold link the red accent button and a plain one tertiary', async () => {
    await render();
    const [accent, plain] = document.querySelectorAll('bd-features-tab bd-button');
    expect(accent.getAttribute('appearance')).toBe('accent');
    expect(plain.getAttribute('appearance')).toBe('tertiary');
  });
});
