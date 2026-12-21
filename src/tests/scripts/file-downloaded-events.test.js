import {
  describe, it, expect, vi, beforeAll, beforeEach,
} from 'vitest';

const push = vi.fn();

vi.mock('@repobit/dex-data-layer', () => ({
  AdobeDataLayerService: { push: (...args) => push(...args) },
  ButtonClickEvent: vi.fn(function ButtonClickEvent(name, data) {
    this.name = name;
    this.data = data;
  }),
  PageLoadStartedEvent: vi.fn(),
  UserDetectedEvent: vi.fn(),
  PageErrorEvent: vi.fn(),
  ProductLoadedEvent: vi.fn(),
}));
vi.mock('@repobit/dex-utils', () => ({ getUserVisitorId: vi.fn() }));
vi.mock('../../scripts/user.js', () => ({ default: {} }));
vi.mock('../../scripts/page.js', () => ({ default: {} }));
vi.mock('../../scripts/target.js', () => ({ getTargetExperimentDetails: vi.fn() }));
vi.mock('../../scripts/utils/utils.js', () => ({
  getExperimentDetails: vi.fn(),
  generatePageLoadStartedName: vi.fn(),
  getProductFinding: vi.fn(),
}));

const { handleFileDownloadedEvents } = await import('../../scripts/libs/data-layer.js');

/** The asset of every file-downloaded event pushed so far. */
const assets = () => push.mock.calls
  .filter(([event]) => event.name === 'file downloaded')
  .map(([event]) => event.data.asset);

/** A component that, like bd-button inside bd-report-promo, renders its link in a shadow root. */
class ShadowCta extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' }).innerHTML = `<a href="${this.getAttribute('cta-href')}"><span>Get it</span></a>`;
  }
}

describe('handleFileDownloadedEvents', () => {
  beforeAll(() => {
    customElements.define('test-shadow-cta', ShadowCta);
    // jsdom cannot navigate, so keep the anchor clicks on the page
    document.addEventListener('click', (event) => event.preventDefault());
    handleFileDownloadedEvents();
  });

  beforeEach(() => {
    push.mockClear();
    document.body.innerHTML = '';
  });

  it('tracks a design-system bd-link, which carries the file in its own href', () => {
    document.body.innerHTML = '<bd-link href="https://example.com/files/report.pdf">Report</bd-link>';
    document.querySelector('bd-link').click();
    expect(assets()).toEqual(['report.pdf']);
  });

  it('tracks the <a> a component renders in its shadow root', () => {
    document.body.innerHTML = '<test-shadow-cta cta-href="/files/guide.docx"></test-shadow-cta>';
    document.querySelector('test-shadow-cta').shadowRoot.querySelector('span').click();
    expect(assets()).toEqual(['guide.docx']);
  });

  it('tracks a link added after the handler was set up', () => {
    const link = document.createElement('a');
    link.href = '/files/sheet.xlsx';
    document.body.append(link);
    link.click();
    expect(assets()).toEqual(['sheet.xlsx']);
  });

  it('tracks a click on an icon inside the link, not the icon\'s own href', () => {
    document.body.innerHTML = `
      <a href="/files/report.pdf"><svg><use href="#icon-download"></use></svg></a>`;
    document.querySelector('use').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
    expect(assets()).toEqual(['report.pdf']);
  });

  it('ignores links to pages and an href it cannot parse', () => {
    document.body.innerHTML = `
      <a href="/en-us/consumer/">Page</a>
      <bd-link href="http://[bad.pdf">Broken</bd-link>`;
    document.querySelector('a').click();
    expect(() => document.querySelector('bd-link').click()).not.toThrow();
    expect(assets()).toEqual([]);
  });
});
