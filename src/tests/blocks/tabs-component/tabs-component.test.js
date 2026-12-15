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

  it('gives every panel the compact look, the picture right of the copy unless image-left', async () => {
    await render();
    document.querySelectorAll('bd-features-tab').forEach((feature) => {
      expect(feature.hasAttribute('reverse')).toBe(false);
      expect(feature.getAttribute('appearance')).toBe('compact');
    });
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

/*
 * The consumer page's authoring: a title of bare bold words, an icon and a
 * label in every tab, and panel rows of [copy] [picture] or [picture] [copy],
 * the copy a heading and a list.
 */
const PICTURE = '<picture><img src="/media_1.png" width="750" height="750" alt=""></picture>';

const renderLegacy = async (pictureFirst = false) => {
  const copy = '<div><h3 id="safe"><strong>Safe data. Safe you.</strong></h3><ul><li>One.</li><li>Two.</li></ul></div>';
  const media = `<div>${PICTURE}</div>`;
  document.body.innerHTML = `
    <main>
      <div class="section">
        <div class="tabs-component-wrapper">
          <div class="tabs-component block">
            <div><div><strong>Digital Life Protection</strong></div><div></div></div>
            <div><div></div><div></div></div>
            <div><div>${PICTURE}<strong>Device Protection</strong></div></div>
            <div>${pictureFirst ? media + copy : copy + media}</div>
          </div>
        </div>
      </div>
    </main>`;
  await decorate(document.querySelector('.tabs-component'));
};

describe('tabs-component, the legacy authoring', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('takes a title row of bare words as the section title', async () => {
    await renderLegacy();
    const title = document.querySelector('bd-section-header bd-h[slot="title"]');
    expect(title.getAttribute('as')).toBe('h2');
    expect(title.textContent).toBe('Digital Life Protection');
  });

  it('keeps an icon tab\'s label, which names the tab', async () => {
    await renderLegacy();
    const tab = document.querySelector('bd-tab');
    expect(tab.getAttribute('aria-label')).toBe('Device Protection');
    expect(tab.querySelector('.tab-label').textContent).toBe('Device Protection');
    expect(tab.querySelector('picture img').getAttribute('alt')).toBe('');
  });

  it('reads the copy from the cell beside the picture: its heading and its list', async () => {
    await renderLegacy();
    const feature = document.querySelector('bd-features-tab');
    expect(feature.querySelector('bd-h[slot="title"]').textContent).toBe('Safe data. Safe you.');
    expect(feature.querySelectorAll('bd-list bd-li')).toHaveLength(2);
    expect(feature.querySelector('bd-img[slot="media"]')).not.toBeNull();
  });

  it('keeps the picture on its authored side, in the compact look either way', async () => {
    await renderLegacy(false);
    let feature = document.querySelector('bd-features-tab');
    expect(feature.hasAttribute('reverse')).toBe(false);
    expect(feature.getAttribute('appearance')).toBe('compact');
    await renderLegacy(true);
    feature = document.querySelector('bd-features-tab');
    expect(feature.hasAttribute('reverse')).toBe(true);
    expect(feature.getAttribute('appearance')).toBe('compact');
  });
});
