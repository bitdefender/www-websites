import { describe, expect, it } from 'vitest';

import { decorateSections } from '../../scripts/lib-franklin.js';
import { decorateSections as decorateSectionsApi } from '../../scripts/lib-franklin-api.js';

// One section's Section Metadata, as the two aem rendering versions deliver it.
// Version 1 (www-websites): the block, read by decorateSections.
const V1 = `
  <div>
    <h2>Plans</h2>
    <div class="section-metadata">
      <div><div>Style</div><div>top_blue, pt-0</div></div>
      <div><div>Sticky Navigation Item</div><div>All-in-One Plans</div></div>
      <div><div>products</div><div>ts_i/5/1, ps_i/5/1</div></div>
      <div><div>plans1</div><div>{[ 3, avpm, 3u-1y], 3}</div></div>
      <div><div>avpm/1/1 (Bitdefender Antivirus Plus Multiplatform)</div><div>USD 24.99</div></div>
      <div><div>price</div><div>49,99</div></div>
      <div><div>Check Button Text</div><div>Check another link, now</div></div>
      <div><div>video</div><div><a href="https://www.youtube.com/embed/a,b">video</a></div></div>
    </div>
  </div>`;
// Version 2 (da-www-websites, sites created on or after 2026-05-01): applied by the pipeline
// (helix-html-pipeline extract-section-metadata.js).
const V2 = `
  <div class="top-blue pt-0"
    data-sticky-navigation-item="All-in-One Plans"
    data-products="ts_i/5/1,ps_i/5/1"
    data-plans1="{[ 3,avpm,3u-1y],3}"
    data-avpm-1-1--bitdefender-antivirus-plus-multiplatform-="USD 24.99"
    data-price="49,99"
    data-check-button-text="Check another link,now"
    data-video="https://www.youtube.com/embed/a,b">
    <h2>Plans</h2>
  </div>`;

function decorate(html, fn = decorateSections) {
  document.body.innerHTML = `<main>${html}</main>`;
  const main = document.querySelector('main');
  fn(main);
  return main.querySelector(':scope > .section');
}

describe('decorateSections on server-side Section Metadata (rendering version 2)', () => {
  it('gives blocks the same section as the Section Metadata block does', () => {
    const v1 = decorate(V1);
    const v2 = decorate(V2);

    expect({ ...v2.dataset }).toEqual({ ...v1.dataset });
    expect(v2.id).toBe(v1.id);
    expect(v2.id).toBe('section-all-in-one-plans');
  });

  it('maps the sticky navigation item the way the block path does', () => {
    const section = decorate(V2);

    expect(section.dataset.stickyNavName).toBe('All-in-One Plans');
    expect(section.hasAttribute('data-sticky-navigation-item')).toBe(false);
  });

  it('keeps an id the pipeline set from an Id row', () => {
    const section = decorate(`
      <div id="products" data-sticky-navigation-item="Overview"><h2>Plans</h2></div>`);

    expect(section.id).toBe('products');
    expect(section.dataset.stickyNavName).toBe('Overview');
  });

  it('puts back the space after commas, except between digits and in URLs', () => {
    const section = decorate(V2);

    expect(section.dataset.products).toBe('ts_i/5/1, ps_i/5/1');
    expect(section.dataset.plans1).toBe('{[ 3, avpm, 3u-1y], 3}');
    expect(section.dataset.checkButtonText).toBe('Check another link, now');
    expect(section.dataset.price).toBe('49,99');
    expect(section.dataset.video).toBe('https://www.youtube.com/embed/a,b');
  });

  it('writes an underscore style with a dash on both versions', () => {
    const v1 = decorate(V1);
    const v2 = decorate(V2);

    expect([...v1.classList].sort()).toEqual(['pt-0', 'section', 'top-blue']);
    expect([...v2.classList].sort()).toEqual([...v1.classList].sort());
  });

  it('leaves the rest of a version 1 section as it was', () => {
    const section = decorate(V1);

    expect(section.dataset.products).toBe('ts_i/5/1, ps_i/5/1');
    expect(section.querySelector('.section-metadata')).toBeNull();
  });

  it('does the same in lib-franklin-api.js', () => {
    const v1 = decorate(V1, decorateSectionsApi);
    const v2 = decorate(V2, decorateSectionsApi);

    expect([...v2.classList].sort()).toEqual(['pt-0', 'section', 'top-blue']);
    expect([...v1.classList].sort()).toEqual([...v2.classList].sort());

    // that copy has no sticky navigation handling: the item stays a data attribute
    expect({ ...v2.dataset }).toEqual({ ...v1.dataset });
  });
});
