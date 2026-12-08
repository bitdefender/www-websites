/**
 * Unit tests for the story block's actions: each authored link becomes a
 * bd-button, and what a press does follows the link. A YouTube link plays in
 * the video modal, a /fragments/ link opens that fragment as a modal, and any
 * other link stays the button's href. The design system modules are replaced
 * by an empty module, so these tests check the markup the block builds.
 */
import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';

vi.mock('../../../scripts/scripts.js', () => ({ openModal: vi.fn(), openVideoModal: vi.fn() }));

const { openModal, openVideoModal } = await import('../../../scripts/scripts.js');
const { default: decorate } = await import('../../../blocks/story/story.js');

const FILM = 'https://www.youtube.com/watch?v=sbgHgJYpDqU';

async function render(links) {
  document.body.innerHTML = `<main><div class="section"><div class="story-wrapper"><div class="story block">
    <div><div><h2 id="one-attack">An ad. A call. A chat. One attack.</h2>${links}</div></div>
  </div></div></div></main>`;
  const block = document.querySelector('.story');
  await decorate(block);
  return [...block.querySelectorAll('bd-story > bd-button[slot="actions"]')];
}

describe('story block actions', () => {
  beforeEach(() => {
    vi.mocked(openModal).mockClear();
    vi.mocked(openVideoModal).mockClear();
  });

  it('plays a YouTube link in the video modal, with no href to follow', async () => {
    const [button] = await render(`<p><a href="${FILM}">Watch the film</a></p>`);
    expect(button.textContent).toBe('Watch the film');
    expect(button.hasAttribute('href')).toBe(false);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(click);
    expect(openVideoModal).toHaveBeenCalledWith(FILM);
    expect(click.defaultPrevented).toBe(true);
  });

  it('takes a youtu.be link as a YouTube one', async () => {
    const [button] = await render('<p><a href="https://youtu.be/sbgHgJYpDqU">Watch the film</a></p>');
    button.click();
    expect(openVideoModal).toHaveBeenCalledWith('https://youtu.be/sbgHgJYpDqU');
  });

  it('opens a fragment link as a modal', async () => {
    const [button] = await render('<p><a href="/en-us/fragments/film">Watch the film</a></p>');
    button.click();
    expect(openModal).toHaveBeenCalledWith('/en-us/fragments/film');
    expect(openVideoModal).not.toHaveBeenCalled();
  });

  it('keeps any other link as the button href', async () => {
    const [button] = await render('<p><strong><a href="/en-us/solutions">Explore</a></strong></p>');
    expect(button.getAttribute('href')).toBe('/en-us/solutions');
    expect(button.getAttribute('appearance')).toBe('accent');
    button.click();
    expect(openModal).not.toHaveBeenCalled();
    expect(openVideoModal).not.toHaveBeenCalled();
  });
});
