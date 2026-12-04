import { load } from '@repobit/dex-system-design/loader';
import { liftSectionHeader, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * A picture that tells a story and the line it adds up to, on the design
 * system's bd-story: the Solutions Refresh "An ad. A call. A chat. One
 * attack." band. Authored as rows:
 *   [picture]
 *   [heading, optional paragraph, link]
 * The heading is the headline over the photo's faded foot; a link is its
 * action (bold: the primary button, plain: the white outline the dark band
 * takes). The section's default content opens it as a centred header. The
 * band's dark ground is the section's: Section Metadata `Theme: dark`.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const toButton = (a, dark) => {
  const button = document.createElement('bd-button');
  button.slot = 'actions';
  const strong = a.closest('strong, b');
  // eslint-disable-next-line no-nested-ternary
  button.setAttribute('appearance', strong ? 'accent' : (dark ? 'outline-white' : 'tertiary'));
  button.setAttribute('href', a.getAttribute('href') || '');
  if (a.target) button.setAttribute('target', a.target);
  button.textContent = text(a);
  return button;
};

export default async function decorate(block) {
  wrapSectionInDsSection(block);
  const header = liftSectionHeader(block, { defaultLayout: 'centered' });
  const dark = block.closest('[data-theme="dark"]') !== null;

  const story = document.createElement('bd-story');
  const picture = block.querySelector('picture');
  const img = picture?.querySelector('img');
  if (img) {
    const media = document.createElement('bd-img');
    media.slot = 'media';
    media.setAttribute('src', img.currentSrc || img.src);
    media.setAttribute('alt', img.alt || '');
    ['width', 'height'].forEach((name) => img.getAttribute(name) && media.setAttribute(name, img.getAttribute(name)));
    media.setAttribute('loading', 'lazy');
    story.append(media);
  }

  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', heading.tagName.toLowerCase());
    title.textContent = text(heading);
    if (heading.id) story.id = heading.id;
    story.append(title);
  }

  const copy = [...block.querySelectorAll('p')].find((p) => !p.querySelector('a, picture') && text(p));
  if (copy) {
    const description = document.createElement('bd-p');
    description.slot = 'description';
    description.append(...copy.childNodes);
    story.append(description);
  }

  block.querySelectorAll('a').forEach((a) => story.append(toButton(a, dark)));

  try {
    await load(story);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('story: DSN import failed, keeping the authored content', err);
    await header;
    return;
  }
  block.replaceChildren(story);
  await header;
}
