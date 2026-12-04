import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';

const mocks = vi.hoisted(() => ({
  storeConfigs: [],
  getProduct: vi.fn(),
  getOffers: vi.fn(),
  configMbox: undefined,
}));

vi.mock('@repobit/dex-store', () => ({
  Store: vi.fn(function Store(config) {
    mocks.storeConfigs.push(config);
    this.getProduct = mocks.getProduct;
  }),
}));

vi.mock('../../../scripts/target.js', () => ({
  target: {
    getOffers: mocks.getOffers,
    get configMbox() { return Promise.resolve(mocks.configMbox); },
    appendVisitorIDsTo: vi.fn(async (url) => `${url}&visitor=1`),
  },
}));

vi.mock('../../../scripts/page.js', () => ({ default: { locale: 'en-us' } }));
vi.mock('../../../scripts/user.js', () => ({ default: { locale: Promise.resolve('DE-DE') } }));
vi.mock('../../../scripts/utils/utils.js', () => ({
  getBuyLinkRef: ({ campaign }) => `WEBSITES_${campaign}`,
}));

const { default: decorate } = await import('../../../blocks/exit-popup/exit-popup.js');

const option = {
  getDiscount: vi.fn(() => 40),
  getBuyLink: () => 'https://www.bitdefender.com/buy/tsmd?LANG=en',
  getDiscountedPrice: () => 29.99,
  getPrice: () => 49.99,
  getProduct: () => ({ getCurrency: () => 'USD' }),
};

function setup({ product = 'tsmd,5,1', custompid = '' } = {}) {
  document.body.innerHTML = `
    <main>
      <div class="section exit-popup-container" data-product="${product}" data-custompid="${custompid}">
        <div class="exit-popup">
          <h5>Wait! Get 50% off</h5>
          <p class="button-container"><a href="#buy">Buy now with 50% off</a></p>
        </div>
      </div>
    </main>`;
  return document.querySelector('.exit-popup');
}

describe('exit-popup', () => {
  beforeEach(() => {
    mocks.storeConfigs.length = 0;
    mocks.configMbox = undefined;
    mocks.getOffers.mockResolvedValue({ promotion: 'EXITPROMO' });
    mocks.getProduct.mockResolvedValue({
      getOption: vi.fn(async ({ subscription }) => (subscription === 12 ? option : undefined)),
    });
  });

  it('prices the button and title from the store option', async () => {
    const block = setup();
    await decorate(block);

    const link = block.querySelector('a');
    expect(block.querySelector('h5').textContent).toBe('Wait! Get 40% off');
    expect(link.textContent).toBe('Buy now with 40% off');
    expect(link.title).toBe('Buy now with 40% off');
    expect(link.getAttribute('href')).toBe('https://www.bitdefender.com/buy/tsmd?LANG=en');
    expect(link.dataset).toMatchObject({
      product: 'tsmd',
      buyPrice: '29.99',
      oldPrice: '49.99',
      currency: 'USD',
      variation: '5u-1y',
    });
    expect(mocks.getProduct).toHaveBeenCalledWith({ id: 'tsmd' });
    expect(option.getDiscount).toHaveBeenCalledWith({ percentage: true, symbol: false });
  });

  it('forces the exit mbox promotion, then the section custompid, as the campaign', async () => {
    await decorate(setup({ custompid: 'SECTIONPID' }));
    expect(await mocks.storeConfigs[0].campaign({ id: 'tsmd', campaign: 'PAGEPROMO' })).toBe('EXITPROMO');

    mocks.getOffers.mockResolvedValue(undefined);
    await decorate(setup({ custompid: 'SECTIONPID' }));
    expect(await mocks.storeConfigs[1].campaign({ id: 'tsmd' })).toBe('SECTIONPID');
  });

  it('uses the page locale, or the visitor locale when Target asks for geo-IP pricing', async () => {
    await decorate(setup());
    expect(mocks.storeConfigs[0].locale).toBe('en-us');

    mocks.configMbox = { useGeoIpPricing: true };
    await decorate(setup());
    expect(mocks.storeConfigs[1].locale).toBe('de-de');
  });

  it('adds REF and the visitor IDs to the buy link', async () => {
    await decorate(setup());
    const { buyLink } = mocks.storeConfigs[0].transformers;

    const href = await buyLink({ buyLink: 'https://www.bitdefender.com/buy/tsmd', product: { campaign: 'EXITPROMO' } });
    expect(href).toBe('https://www.bitdefender.com/buy/tsmd?REF=WEBSITES_EXITPROMO&visitor=1');
  });

  it('falls back to the 1-month option of a monthly product', async () => {
    const getOption = vi.fn(async ({ subscription }) => (subscription === 1 ? option : undefined));
    mocks.getProduct.mockResolvedValue({ getOption });

    const block = setup({ product: 'vpn-monthly,10,1' });
    await decorate(block);

    expect(getOption).toHaveBeenNthCalledWith(1, { devices: 10, subscription: 12 });
    expect(getOption).toHaveBeenNthCalledWith(2, { devices: 10, subscription: 1 });
    expect(block.querySelector('a').textContent).toBe('Buy now with 40% off');
  });

  it('leaves the authored copy alone when the store has no product', async () => {
    mocks.getProduct.mockResolvedValue(undefined);
    const block = setup();
    await decorate(block);

    expect(block.querySelector('a').getAttribute('href')).toBe('#buy');
    expect(block.querySelector('h5').textContent).toBe('Wait! Get 50% off');
  });
});
