/**
 * Unit tests for the ai-concierge block, as a section in the page and as the floating bar.
 * ai-concierge.mock.html has every authored row, and a second tab that leaves its caption out.
 * Adobe's web agent and the Web SDK are stubs: these tests check the markup the block builds
 * and what it hands the agent, not the agent itself.
 */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';

import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';
import { decorateBlocks, decorateSections } from '../../../scripts/lib-franklin.js';

// eslint-disable-next-line no-underscore-dangle
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const flush = () => new Promise((resolve) => { setTimeout(resolve); });

/** The block module afresh: it keeps a single agent per page. */
async function render(variant = '') {
  vi.resetModules();
  const { default: decorate } = await import('../../../blocks/ai-concierge/ai-concierge.js');
  const html = await readFile(path.join(__dirname, 'ai-concierge.mock.html'), 'utf-8');
  document.body.innerHTML = `<main>${html.replace('class="ai-concierge"', `class="ai-concierge ${variant}"`)}</main>`;
  const main = document.querySelector('main');
  decorateSections(main);
  decorateBlocks(main);
  const block = main.querySelector('.ai-concierge');
  decorate(block);
  await flush();
  return block;
}

let bootstrap;

beforeEach(() => {
  bootstrap = vi.fn(async () => {});
  window.adobe = { concierge: { bootstrap } };
  window.alloy = vi.fn(async () => ({}));
  window.ADOBE_MC_EVENT_LOADED = true;
});

afterEach(() => {
  delete window.adobe;
  delete window.alloy;
  delete window.ADOBE_MC_EVENT_LOADED;
  document.documentElement.className = '';
});

describe('ai-concierge block, in the page', () => {
  let block;

  beforeEach(async () => {
    block = await render();
  });

  it('shows the section header and the background', () => {
    expect(block.querySelector('.ai-concierge__eyebrow').textContent).toBe('AI assistant');
    expect(block.querySelector('h2.ai-concierge__title').textContent).toBe('Not sure which protection you need?');
    expect(block.querySelector('.ai-concierge__subtitle a').getAttribute('href')).toBe('/en-us/consumer/');
    expect(block.querySelector('.ai-concierge__background img')).not.toBeNull();
    expect(block.querySelector('.ai-concierge__launcher')).toBeNull();
  });

  it('builds the card: heading, description, tabs and footer', () => {
    expect(block.querySelector('h3.ai-concierge__heading').textContent).toBe('What are you trying to protect?');
    expect(block.querySelector('.ai-concierge__description').textContent).toMatch(/^Describe your situation/);
    expect(block.querySelector('.ai-concierge__privacy').textContent).toMatch(/^Your input stays private/);
    expect(block.querySelector('.ai-concierge__credit').textContent).toBe('Powered by Bitdefender AI*');
    expect(block.querySelector('.ai-concierge__expand').getAttribute('aria-expanded')).toBe('false');
    expect(block.querySelector('#ai-concierge-agent')).not.toBeNull();
  });

  it('makes a tab of each labelled Tab row, the first one selected', () => {
    const tabs = [...block.querySelectorAll('[role="tab"]')];
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Home & family', 'Small business']);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false']);

    const panels = [...block.querySelectorAll('[role="tabpanel"]')];
    expect(panels.map((panel) => panel.hidden)).toEqual([false, true]);
    expect(panels[0].querySelector('.ai-concierge__caption').textContent).toBe('Personal devices, identity, kids');
    expect(panels[1].querySelector('.ai-concierge__caption')).toBeNull();
  });

  it('asks the question after the colon, or the label', () => {
    const chips = [...block.querySelectorAll('.ai-concierge__chip')];
    expect(chips.map((chip) => chip.textContent)).toEqual(['Suspicious texts', 'Kids online', 'Same question']);
    expect(chips[0].dataset.prompt).toBe('I got a suspicious text message. Is it a scam?');
    expect(chips[1].dataset.prompt).toBe('Kids online');
  });

  it('switches tabs on click and with the arrow keys', () => {
    const tabs = [...block.querySelectorAll('[role="tab"]')];
    tabs[1].click();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(block.querySelector(`#${tabs[1].getAttribute('aria-controls')}`).hidden).toBe(false);

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  });

  it('starts the agent with the authored settings and each prompt once', () => {
    expect(bootstrap).toHaveBeenCalledOnce();
    const [{ selector, stickySession, stylingConfigurations }] = bootstrap.mock.calls[0];

    expect(selector).toBe('#ai-concierge-agent');
    expect(stickySession).toBe(true);
    expect(stylingConfigurations.id).toBe('0071c667-a429-4042-bb45-70e5f68910d0');
    expect(stylingConfigurations.text['input.placeholder']).toBe('Or describe it in your own words');
    expect(stylingConfigurations.arrays['welcome.examples'].map(({ text }) => text)).toEqual([
      'I got a suspicious text message. Is it a scam?',
      'Kids online',
    ]);

    const notice = stylingConfigurations.behavior.privacyNotice;
    expect(notice.title).toBe('Before we start');
    expect(notice.links).toEqual([{
      text: 'Privacy Policy',
      url: 'https://www.bitdefender.com/en-us/site/view/legal-privacy-policy-for-bitdefender-websites',
    }]);
  });

  it('expands the card full screen, and Escape brings it back', () => {
    const card = block.querySelector('.ai-concierge__card');
    const expand = block.querySelector('.ai-concierge__expand');

    expand.click();
    expect(card.classList.contains('ai-concierge__card--expanded')).toBe(true);
    expect(expand.getAttribute('aria-expanded')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(card.classList.contains('ai-concierge__card--expanded')).toBe(false);
  });
});

describe('ai-concierge block, floating', () => {
  let block;

  beforeEach(async () => {
    block = await render('floating');
  });

  it('shows only the bar, with the authored text, and no section header', () => {
    const launcher = block.querySelector('.ai-concierge__launcher');
    expect(launcher.textContent).toBe('Ask Bitdefender anything');
    expect(block.querySelector('.ai-concierge__card').hidden).toBe(true);
    expect(block.querySelector('.ai-concierge__header')).toBeNull();
    expect(block.querySelector('.ai-concierge__background')).toBeNull();
  });

  it('loads the agent only once the bar is clicked', async () => {
    expect(bootstrap).not.toHaveBeenCalled();

    block.querySelector('.ai-concierge__launcher').click();
    await flush();
    expect(bootstrap).toHaveBeenCalledOnce();
  });

  it('expands into the card, and closes back into the bar', () => {
    const launcher = block.querySelector('.ai-concierge__launcher');
    const card = block.querySelector('.ai-concierge__card');

    launcher.click();
    expect(card.hidden).toBe(false);
    expect(launcher.hidden).toBe(true);
    expect(card.getAttribute('role')).toBe('dialog');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(card.hidden).toBe(true);
    expect(launcher.hidden).toBe(false);
    expect(document.activeElement).toBe(launcher);
  });
});
