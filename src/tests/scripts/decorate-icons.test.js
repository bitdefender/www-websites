import {
  afterEach, describe, expect, it, vi,
} from 'vitest';
import { decorateIcons } from '../../scripts/lib-franklin.js';

const SVG = '<svg viewBox="0 0 1 1"></svg>';

describe('decorateIcons', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('fills the copies a block made of its icons while they were downloading', async () => {
    let respond;
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => { respond = resolve; })));
    const main = document.createElement('main');
    main.innerHTML = '<div class="wheel-carousel"><span class="icon icon-late-logo"></span></div>';

    const decorated = decorateIcons(main);
    await vi.waitFor(() => expect(respond).toBeDefined());
    const block = main.firstElementChild;
    const markup = block.innerHTML;
    block.textContent = '';
    block.innerHTML = `<div>${markup}</div><div>${markup}</div>`;
    respond({ ok: true, text: async () => SVG });
    await decorated;

    const icons = [...main.querySelectorAll('span.icon')];
    expect(icons).toHaveLength(2);
    expect(icons.every((icon) => icon.querySelector('svg'))).toBe(true);
  });

  it('leaves alone an icon a block added that was not downloaded', async () => {
    let respond;
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => { respond = resolve; })));
    const main = document.createElement('main');
    main.innerHTML = '<span class="icon icon-known-logo"></span>';

    const decorated = decorateIcons(main);
    await vi.waitFor(() => expect(respond).toBeDefined());
    main.insertAdjacentHTML('beforeend', '<span class="icon icon-other-logo"></span><span class="icon"></span>');
    respond({ ok: true, text: async () => SVG });
    await decorated;

    expect(main.querySelector('.icon-known-logo svg')).toBeTruthy();
    expect(main.querySelector('.icon-other-logo').innerHTML).toBe('');
  });
});
