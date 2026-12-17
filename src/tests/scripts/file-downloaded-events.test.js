import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';

const push = vi.fn();

vi.mock('@repobit/dex-data-layer', () => ({
  AdobeDataLayerService: { push: (...args) => push(...args) },
  ButtonClickEvent: class {
    constructor(name, data) { this.name = name; this.data = data; }
  },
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

describe('handleFileDownloadedEvents', () => {
  beforeEach(() => {
    push.mockClear();
    document.body.innerHTML = '';
  });

  // jsdom cannot navigate, so keep the anchor clicks on the page
  document.addEventListener('click', (event) => event.preventDefault());

  it('does not throw on a design-system bd-link, which does not stringify to its URL', () => {
    document.body.innerHTML = `
      <bd-link href="https://example.com/files/report.pdf">Report</bd-link>
      <a href="https://example.com/files/sheet.xlsx">Sheet</a>`;
    expect(() => handleFileDownloadedEvents()).not.toThrow();
  });

  it('reports the file name when a bd-link or an anchor is clicked', () => {
    document.body.innerHTML = `
      <bd-link href="https://example.com/files/report.pdf">Report</bd-link>
      <a href="/files/guide.docx">Guide</a>`;
    handleFileDownloadedEvents();
    document.querySelector('bd-link').click();
    document.querySelector('a').click();
    expect(push.mock.calls.map(([event]) => event.data.asset)).toEqual(['report.pdf', 'guide.docx']);
  });

  it('skips an href it cannot parse and still wires the rest', () => {
    document.body.innerHTML = `
      <bd-link href="http://[bad.pdf">Broken</bd-link>
      <a href="https://example.com/files/ok.pdf">Ok</a>`;
    expect(() => handleFileDownloadedEvents()).not.toThrow();
    document.querySelector('a').click();
    expect(push).toHaveBeenCalledTimes(1);
  });
});
