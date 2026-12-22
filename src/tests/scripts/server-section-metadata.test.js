import {
  afterEach, describe, expect, it,
} from 'vitest';

import { decorateSections, toPageRelativeUrl, toSectionId } from '../../scripts/lib-franklin.js';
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

describe('section ids on both rendering versions', () => {
  it('writes the id as rendering v2 does (helix-html-pipeline toSectionId)', () => {
    expect(toSectionId('heroColumn')).toBe('herocolumn');
    expect(toSectionId('customQuoteCarousel')).toBe('customquotecarousel');
    expect(toSectionId('products')).toBe('products');
    expect(toSectionId('Plans & Pricing ')).toBe('plans-pricing');
    expect(toSectionId('2nd-row')).toBe('nd-row');
  });

  it('gives a SharePoint Id row the id rendering v2 gives it', () => {
    const v1 = decorate(`
      <div>
        <p>Hero</p>
        <div class="section-metadata"><div><div>Id</div><div>heroColumn</div></div></div>
      </div>`);
    const v2 = decorate('<div id="herocolumn"><p>Hero</p></div>');

    expect(v1.id).toBe('herocolumn');
    expect(v2.id).toBe(v1.id);
  });
});

describe('images in Section Metadata on a page served from a shared locale folder', () => {
  const MEDIA = 'media_1a22a6e7a4db8c548f2c6bb637333cd63dbb811cf.jpg?width=750&format=jpg&optimize=medium';

  afterEach(() => window.history.replaceState({}, '', '/'));

  // locale-router serves /en-bg/consumer/... from the /en-global/consumer/ documents
  it('points at the page folder on both versions', () => {
    window.history.replaceState({}, '', '/en-bg/consumer/virus-scanner-for-mac');
    const v1 = decorate(`
      <div>
        <p>Banner</p>
        <div class="section-metadata">
          <div><div>bg-image</div><div><picture><img src="./${MEDIA.replaceAll('&', '&amp;')}"></picture></div></div>
        </div>
      </div>`);
    const v2 = decorate(`
      <div data-bg-image="https://stage--da-www-websites--bitdefender.aem.page/en-global/consumer/${MEDIA.replaceAll('&', '&amp;')}">
        <p>Banner</p>
      </div>`);

    expect(v1.dataset.bgImage).toBe(`${window.location.origin}/en-bg/consumer/${MEDIA}`);
    expect(v2.dataset.bgImage).toBe(v1.dataset.bgImage);
  });

  // locale-router fetches the page for stage.bitdefender.com, which the pipeline then uses as
  // the host: the folder is the only thing wrong
  it('moves an image on the page host into the page folder', () => {
    const page = new URL('https://stage.bitdefender.com/en-bg/consumer/virus-scanner-for-mac');

    expect(toPageRelativeUrl(`https://stage.bitdefender.com/en-global/consumer/${MEDIA}`, page))
      .toBe(`https://stage.bitdefender.com/en-bg/consumer/${MEDIA}`);
  });

  it('maps every image of a row and the production hosts', () => {
    const page = new URL('https://stage.bitdefender.com/de-at/consumer/thank-you');
    const live = `https://main--da-www-websites--bitdefender.aem.live/de-de/consumer/${MEDIA}`;
    const prod = `https://www.bitdefender.com/de-de/consumer/${MEDIA}`;

    expect(toPageRelativeUrl(live, page)).toBe(`https://stage.bitdefender.com/de-at/consumer/${MEDIA}`);
    expect(toPageRelativeUrl(prod, page)).toBe(`https://stage.bitdefender.com/de-at/consumer/${MEDIA}`);

    window.history.replaceState({}, '', '/de-at/consumer/thank-you');
    const section = decorate(`<div data-desktop-picture="${live.replaceAll('&', '&amp;')},${live.replaceAll('&', '&amp;')}"><p>x</p></div>`);
    const local = `${window.location.origin}/de-at/consumer/${MEDIA}`;
    expect(section.dataset.desktopPicture).toBe(`${local},${local}`);
  });

  it('leaves links and images that are not next to the document alone', () => {
    const page = new URL('https://stage.bitdefender.com/en-bg/consumer/free-antivirus');
    [
      // authored absolute links
      'https://www.bitdefender.com/en-us/consumer/mobile-security-ios',
      'https://www.bitdefender.com/nuxt/api/en-us/rss/hotforsecurity/scam/',
      'https://www.youtube.com/embed/abc',
      // a file in another folder
      'https://main--da-www-websites--bitdefender.aem.live/en-us/partners/resources/files/whitepaper.pdf',
      'https://main--da-www-websites--bitdefender.aem.live/en-global/media/media_1a2b.png',
      // another site's media
      'https://main--other-site--bitdefender.aem.live/en-global/consumer/media_1a2b.png',
      'not a url',
    ].forEach((value) => expect(toPageRelativeUrl(value, page)).toBe(value));
  });
});
