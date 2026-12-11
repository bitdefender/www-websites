/**
 * Unit tests for the spotlight-section block: a two-column band on the design
 * system's bd-spotlight, the title and its buttons on one side, the logo, the
 * description and its buttons on the other. The design system modules are an
 * empty stub in tests (vitest.config.js), so these tests check the markup the
 * block builds, not the component's rendering.
 */
import {
  describe, expect, it, vi,
} from 'vitest';
import * as loader from '@repobit/dex-system-design/loader';

import decorate from '../../../blocks/spotlight-section/spotlight-section.js';
import * as franklin from '../../../scripts/lib-franklin.js';
import { decorateBlocks, decorateButtons, decorateSections } from '../../../scripts/lib-franklin.js';

const AUTHORED = `
  <div>
    <div>
      <h3>Bitdefender joined the Global Anti-Scam Alliance</h3>
      <p class="button-container"><a class="button" href="https://www.gasa.org/">Learn more</a></p>
    </div>
    <div>
      <p><picture><img src="./media_gasa.png" alt="GASA"></picture></p>
      <p>The Global Anti-Scam Alliance unites organisations, experts and law enforcement.</p>
      <p class="button-container"><a class="button" href="https://www.gasa.org/report">Read the report</a></p>
    </div>
  </div>`;

function setupSpotlight(content = AUTHORED) {
  document.body.innerHTML = `
    <main>
      <div class="section">
        <div class="spotlight-section-wrapper">
          <div class="spotlight-section block">${content}</div>
        </div>
      </div>
    </main>`;
  return document.querySelector('.spotlight-section');
}

function setupMetadata(content, metadata) {
  document.body.innerHTML = `<main><div>
    <div class="spotlight-section">${content}</div>
    <div class="section-metadata">${Object.entries(metadata)
    .map(([key, value]) => `<div><div>${key}</div><div>${value}</div></div>`).join('')}</div>
  </div></main>`;
  const main = document.querySelector('main');
  decorateButtons(main);
  decorateSections(main);
  decorateBlocks(main);
  return main.querySelector('.spotlight-section');
}

describe('spotlight-section', () => {
  it('replaces the block with one bd-spotlight', async () => {
    const block = setupSpotlight();

    await decorate(block);

    expect(block.children).toHaveLength(1);
    expect(block.firstElementChild.tagName).toBe('BD-SPOTLIGHT');
  });

  it('puts its section on the design system rhythm, in a bd-section', async () => {
    const block = setupSpotlight();

    await decorate(block);

    const section = block.closest('.section');
    expect(section.children).toHaveLength(1);
    expect(section.firstElementChild.tagName).toBe('BD-SECTION');
  });

  it('slots the title as the section\'s h2 and the description as a bd-p, for the band to size', async () => {
    const block = setupSpotlight();

    await decorate(block);

    const spotlight = block.querySelector('bd-spotlight');
    const title = spotlight.querySelector(':scope > bd-h[slot="title"]');
    expect(title.getAttribute('as')).toBe('h2');
    expect(title.textContent).toBe('Bitdefender joined the Global Anti-Scam Alliance');
    ['visual-level', 'color', 'font-weight'].forEach((name) => expect(title.hasAttribute(name)).toBe(false));
    const description = spotlight.querySelector(':scope > bd-p[slot="description"]');
    expect(description.textContent)
      .toBe('The Global Anti-Scam Alliance unites organisations, experts and law enforcement.');
  });

  it('slots the logo above the description, as a bd-img', async () => {
    const block = setupSpotlight();

    await decorate(block);

    const icon = block.querySelector('bd-spotlight > bd-img[slot="icon"]');
    expect(icon.getAttribute('src')).toBe('./media_gasa.png');
    expect(icon.getAttribute('alt')).toBe('GASA');
    expect(block.querySelector('bd-spotlight > picture, bd-spotlight > img')).toBeNull();
  });

  it('draws an icon span as the logo when there is no picture', async () => {
    const block = setupSpotlight(AUTHORED.replace(
      /<p><picture>.*<\/picture><\/p>/,
      '<p><span class="icon icon-gasa-logo"></span></p>',
    ));

    await decorate(block);

    const icon = block.querySelector('bd-spotlight > bd-img[slot="icon"]');
    expect(icon.getAttribute('src')).toBe('/common/icons/gasa-logo.svg');
    expect(icon.getAttribute('alt')).toBe('');
  });

  it('puts each cell\'s buttons under its column, white first and outline after', async () => {
    const block = setupSpotlight();

    await decorate(block);

    const spotlight = block.querySelector('bd-spotlight');
    const [learn] = spotlight.querySelectorAll(':scope > bd-button[slot="actions"]');
    const [report] = spotlight.querySelectorAll(':scope > bd-button[slot="description-actions"]');
    expect(learn.getAttribute('href')).toBe('https://www.gasa.org/');
    expect(learn.getAttribute('appearance')).toBe('white');
    expect(learn.getAttribute('size')).toBe('sm');
    // the label is the button's text, which names it
    expect(learn.textContent).toBe('Learn more');
    expect(learn.hasAttribute('label')).toBe(false);
    expect(learn.children).toHaveLength(0);
    expect(report.getAttribute('href')).toBe('https://www.gasa.org/report');
    expect(report.getAttribute('appearance')).toBe('outline-white');
  });

  it.each(['default', 'spotlight'])('accepts explicit %s style alongside spacing styles', async (style) => {
    const block = setupMetadata(AUTHORED, { Style: `${style}, no-padding-top` });

    await decorate(block);

    expect(block.firstElementChild.tagName).toBe('BD-SPOTLIGHT');
    expect(block.closest('bd-section').hasAttribute('without-padding-top')).toBe(true);
  });

  it('selects icon columns from Section Metadata Style, including corner art and items', async () => {
    const block = setupMetadata(`
      <div>
        <div><h3><span class="icon icon-corner-left"><svg width="400" height="300" viewBox="0 0 400 300"></svg></span></h3></div>
        <div><h2>Why trust us?</h2></div>
        <div><span class="icon icon-corner-right"><svg width="400" height="300" viewBox="0 0 400 300"></svg></span></div>
      </div>
      <div>
        <div><p><span class="icon icon-powered"></span></p><h4>Expertise</h4><p>Trusted protection.</p></div>
        <div></div>
        <div><h4>Always updated</h4><p>Real-time protection.</p></div>
      </div>`, { Style: 'icon-corners' });

    await decorate(block);

    const banner = block.querySelector('bd-icon-columns-banner');
    expect(banner.querySelector('[slot="title"]').textContent).toBe('Why trust us?');
    expect(banner.querySelector('[slot="corner-start"]').getAttribute('src'))
      .toBe('/common/icons/corner-left.svg');
    expect(banner.querySelector('[slot="corner-end"]').getAttribute('src'))
      .toBe('/common/icons/corner-right.svg');
    const items = banner.querySelectorAll('bd-icon-columns-banner-item');
    expect(items).toHaveLength(2);
    expect(items[0].querySelector('[slot="icon"]').getAttribute('src')).toBe('/common/icons/powered.svg');
    expect(items[1].querySelector('[slot="description"]').textContent).toBe('Real-time protection.');
  });

  it('uses the viewBox only for corner SVGs without intrinsic dimensions', async () => {
    const block = setupMetadata(`
      <div>
        <div><span class="icon icon-powered"><svg viewBox="0, 0, 36, 40"></svg></span></div>
        <div><h2>Protection</h2></div>
        <div><span class="icon icon-realprotection"><svg width="33.868" height="39.174" viewBox="0 0 33.868 39.174"></svg></span></div>
      </div>
      <div><div><span class="icon icon-powered"><svg viewBox="0 0 36 40"></svg></span><h4>Expertise</h4></div></div>
    `, { Style: 'icon-corners' });

    await decorate(block);

    const start = block.querySelector('[slot="corner-start"]');
    expect(start.getAttribute('width')).toBe('36');
    expect(start.getAttribute('height')).toBe('40');
    const end = block.querySelector('[slot="corner-end"]');
    expect(end.hasAttribute('width')).toBe(false);
    expect(end.hasAttribute('height')).toBe(false);
    const columnIcon = block.querySelector('[slot="icon"]');
    expect(columnIcon.getAttribute('width')).toBe('56');
    expect(columnIcon.getAttribute('height')).toBe('56');
  });

  it('waits for corner icons to be decorated before reading their SVG dimensions', async () => {
    const block = setupMetadata(`
      <div>
        <div><span class="icon icon-powered"></span></div>
        <div><h2>Protection</h2></div>
      </div>`, { Style: 'icon-corners' });
    const decorateIcons = vi.spyOn(franklin, 'decorateIcons').mockImplementation(async (header) => {
      await Promise.resolve();
      header.querySelector('span.icon').innerHTML = '<svg viewBox="0 0 36 40"></svg>';
    });

    try {
      await decorate(block);
      expect(block.querySelector('[slot="corner-start"]').getAttribute('width')).toBe('36');
      expect(decorateIcons).toHaveBeenCalledOnce();
    } finally {
      decorateIcons.mockRestore();
    }
  });

  it.each(['0 0 -36 40', '0 0 invalid 40'])('warns without applying invalid viewBox dimensions: %s', async (viewBox) => {
    const block = setupMetadata(`
      <div>
        <div><span class="icon icon-powered"><svg viewBox="${viewBox}"></svg></span></div>
        <div><h2>Protection</h2></div>
      </div>`, { Style: 'icon-corners' });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      await decorate(block);
      const corner = block.querySelector('[slot="corner-start"]');
      expect(corner.hasAttribute('width')).toBe(false);
      expect(corner.hasAttribute('height')).toBe(false);
      expect(warn).toHaveBeenCalledWith(
        'spotlight-section: corner SVG has no dimensions or valid viewBox',
        '/common/icons/powered.svg',
      );
    } finally {
      warn.mockRestore();
    }
  });

  it('selects media-feature independently from appearance and keeps alternating media', async () => {
    const block = setupMetadata(`
      <div>
        <div><h3>Protection</h3><p>Stay safe.</p><p><strong><a href="/buy">Buy now</a></strong></p></div>
        <div><picture><img src="/family.png" alt="Family"></picture></div>
      </div>
      <div>
        <div>https://www.youtube.com/embed/abc123</div>
        <div><h4>See it in action</h4><p>Watch the video.</p></div>
      </div>`, { Style: 'media-feature', Appearance: 'contained' });
    block.classList.add('alternating');

    await decorate(block);

    const tabs = [...block.querySelectorAll(':scope > bd-features-tab')];
    expect(tabs).toHaveLength(2);
    expect(tabs.map((tab) => tab.getAttribute('appearance'))).toEqual(['contained', 'contained']);
    expect(tabs.map((tab) => tab.hasAttribute('reverse'))).toEqual([false, true]);
    expect(tabs[0].querySelector('picture[slot="media"] img').getAttribute('alt')).toBe('Family');
    expect(tabs[0].querySelector('bd-button[slot="actions"]').getAttribute('href')).toBe('/buy');
    expect(tabs[1].querySelector('bd-video-player[slot="media"]').getAttribute('src'))
      .toBe('https://www.youtube.com/embed/abc123');
  });

  it.each([
    [undefined, 'light'],
    ['brand-deep', 'brand'],
  ])('keeps CTA appearance %s independent from its style and preserves buttons', async (appearance, surface) => {
    const block = setupMetadata(`<div><div>
      <picture><img src="/shield.png" alt="Shield"></picture>
      <h3>Stay protected</h3>
      <p>Read <a href="/details">the details</a>.</p>
      <p><strong><a href="/buy" target="_blank">Buy now</a></strong></p>
      <p><em><a href="/learn">Learn more</a></em></p>
    </div></div>`, { Style: 'cta-banner', Width: 'full', ...(appearance ? { Appearance: appearance } : {}) });

    await decorate(block);

    const banner = block.querySelector('bd-cta-banner');
    expect(banner.getAttribute('appearance')).toBe(appearance || null);
    expect(banner.getAttribute('width')).toBe('full');
    expect(banner.querySelector('bd-h[slot="title"]').getAttribute('as')).toBe('h3');
    expect(banner.querySelector('picture[slot="media"] img').getAttribute('alt')).toBe('Shield');
    expect(banner.querySelector('[slot="description"] a').getAttribute('href')).toBe('/details');
    const [primary, secondary] = banner.querySelectorAll('[slot="actions"]');
    expect(primary.getAttribute('appearance')).toBe('accent');
    expect(primary.getAttribute('surface')).toBe(surface);
    expect(primary.getAttribute('target')).toBe('_blank');
    expect(primary.getAttribute('rel')).toContain('noopener noreferrer');
    expect(primary.strong).toBe(true);
    expect(primary.fontWeight).toBe('bold');
    expect(primary.textContent).toBe('Buy now');
    expect(secondary.getAttribute('appearance')).toBe('secondary');
  });

  it('keeps authored content and warns when component styles conflict', async () => {
    const block = setupMetadata(AUTHORED, { Style: 'cta-banner, media-feature' });
    const authored = block.innerHTML;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => { });
    try {
      await decorate(block);
      expect(block.innerHTML).toBe(authored);
      expect(warn).toHaveBeenCalledWith(
        'spotlight-section: conflicting styles, keeping the authored content',
        ['media-feature', 'cta-banner'],
      );
    } finally {
      warn.mockRestore();
    }
  });

  it('keeps authored content when the design system cannot load', async () => {
    const block = setupMetadata(AUTHORED, { Style: 'default' });
    const authored = block.innerHTML;
    const error = new Error('DS unavailable');
    const load = vi.spyOn(loader, 'load').mockImplementation(async (content) => {
      if (content.localName === 'bd-spotlight') throw error;
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => { });
    try {
      await decorate(block);
      expect(block.innerHTML).toBe(authored);
      expect(warn).toHaveBeenCalledWith(
        'spotlight-section (default): DSN import failed, keeping the authored content',
        error,
      );
    } finally {
      load.mockRestore();
      warn.mockRestore();
    }
  });
});
