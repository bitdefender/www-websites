import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';

vi.mock('@repobit/dex-utils', () => ({ debounce: (callback) => callback }));

vi.mock('../../../scripts/scripts.js', () => ({
  getLanguageCountryFromPath: vi.fn(() => ({ language: 'en', country: 'us' })),
}));

vi.mock('../../../scripts/utils/utils.js', () => ({
  matchHeights: vi.fn(),
  wrapChildrenWithStoreContext: vi.fn(),
  splitMetadataList: (value) => String(value ?? '').split(',').map((item) => item.trim()).filter(Boolean),
}));

describe('webview-table savings tag', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/en-us/consumer/scam-protection');
  });

  it.each([
    ['the discount and the text', '', true],
    ['only the text in the text-tag variant', 'text-tag', false],
  ])('shows %s', async (_, variant, hasDiscount) => {
    const decorate = (await import('../../../blocks/webview-table/webview-table.js')).default;
    const section = document.createElement('div');
    section.className = 'section';
    section.dataset.products = 'ts_i/5/1,ps_i/5/1';
    section.dataset.featuredProduct = '2';
    section.dataset.saveText = 'Recommended';
    section.innerHTML = `
      <div class="webview-table fixed-font-size ${variant}">
        <div><div></div></div>
        <div><div></div><div><p>Scam Protection</p></div><div><p>Scam Protection Pro</p></div></div>
        <div><div><p>Price</p></div><div><p>{PRICEBOX}</p></div><div><p>{PRICEBOX}</p></div></div>
      </div>`;
    document.body.append(section);

    await decorate(section.querySelector('.webview-table'));

    const tag = section.querySelector('.saving-tag-text');
    expect(tag.textContent.trim()).toBe('Recommended');
    expect(Boolean(tag.querySelector('[data-store-discount]'))).toBe(hasDiscount);
  });
});
