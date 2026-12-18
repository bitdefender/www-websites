import { hasFullWidthHeader, wrapSectionInDsSection, setImageSources } from '../../scripts/utils/utils.js';

/*
 * Two blocks under one name, chosen by the variant:
 * - `image-left`: the design system's tabs (below), the Protection That
 *   Thinks Ahead page's;
 * - any other: the site's own tabs (decorateLegacy, at the end), unchanged,
 *   as the consumer and trusted pages have them.
 *
 * Tabs, each showing a picture beside its copy, on the design system's
 * bd-tab-group with a bd-features-tab in every panel. Authored as rows:
 *   [title]            an eyebrow paragraph (optional) and the heading
 *   [subtitle]         the lead under it
 *   [tab] [tab] ...    one cell per tab: its label, words or a logo picture
 *   [picture] [copy]   one row per tab, in the tabs' order: the panel's
 *                      picture, and its heading, paragraphs and links
 * The title and subtitle become a centred bd-section-header over the group;
 * Section Metadata `Header Width: full` lets it take the column's width.
 * The picture sits right of the copy; the `image-left` variant puts it left,
 * in the panel's `compact` look (the design system's: a 1024 measure, the
 * picture 40 away at 16:9).
 * A link is a button: bold the accent (red) one, plain the outline one; each
 * keeps the `button` class other blocks find the tabs' buttons by.
 *
 * `options` is how a landing page's web component hands its own copy of the
 * block in: the block is then the `.block` inside it.
 */

const text = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';

const buildHeader = (titleRow, subtitleRow, section) => {
  const heading = titleRow?.querySelector('h1, h2, h3, h4, h5, h6');
  const eyebrow = [...(titleRow?.querySelectorAll('p') || [])].find((p) => text(p) && !p.querySelector('picture'));
  const lead = text(subtitleRow) ? subtitleRow : null;
  if (!heading && !eyebrow && !lead) return null;

  const header = document.createElement('bd-section-header');
  header.setAttribute('layout', 'centered');
  if (hasFullWidthHeader(section)) header.setAttribute('full-width', '');
  if (eyebrow) {
    const span = document.createElement('span');
    span.slot = 'eyebrow';
    span.textContent = text(eyebrow);
    header.append(span);
  }
  if (heading) {
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', heading.tagName.toLowerCase());
    title.textContent = text(heading);
    if (heading.id) header.id = heading.id;
    header.append(title);
  }
  if (lead) {
    const description = document.createElement('bd-p');
    description.slot = 'description';
    description.append(...(lead.querySelector('p') || lead.firstElementChild || lead).childNodes);
    header.append(description);
  }
  return header;
};

const buildTab = (cell, index) => {
  const tab = document.createElement('bd-tab');
  tab.setAttribute('panel', `tab-${index + 1}`);
  const picture = cell.querySelector('picture');
  if (picture) {
    // a logo tab: its picture is its label, named by its alt
    const img = picture.querySelector('img');
    if (img && !img.getAttribute('alt')) img.setAttribute('alt', '');
    tab.append(picture);
  } else {
    tab.textContent = text(cell);
  }
  return tab;
};

const toImg = (img) => {
  const media = document.createElement('bd-img');
  media.slot = 'media';
  setImageSources(img, media);
  media.setAttribute('alt', img.getAttribute('alt') || '');
  ['width', 'height'].forEach((name) => img.getAttribute(name) && media.setAttribute(name, img.getAttribute(name)));
  media.setAttribute('loading', 'lazy');
  media.setAttribute('fit', 'cover');
  return media;
};

const toButton = (a) => {
  const button = document.createElement('bd-button');
  button.slot = 'actions';
  button.className = 'button';
  // a bold link: decorateButtons has already traded its <strong> for `primary`
  const bold = a.closest('strong, b') || a.classList.contains('primary');
  button.setAttribute('appearance', bold ? 'accent' : 'tertiary');
  button.setAttribute('href', a.getAttribute('href') || '');
  if (a.target) button.setAttribute('target', a.target);
  button.textContent = text(a);
  return button;
};

const buildPanel = (row, index, imageLeft) => {
  const panel = document.createElement('bd-tab-panel');
  panel.setAttribute('name', `tab-${index + 1}`);
  const feature = document.createElement('bd-features-tab');
  if (imageLeft) {
    feature.setAttribute('reverse', '');
    feature.setAttribute('appearance', 'compact');
  }

  const img = row.querySelector('picture img');
  if (img) feature.append(toImg(img));

  const copy = row.children[1] || row.children[0];
  const heading = copy?.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', heading.tagName.toLowerCase());
    title.textContent = text(heading);
    feature.append(title);
  }
  [...(copy?.querySelectorAll('p') || [])]
    .filter((p) => text(p) && !p.querySelector('a, picture'))
    .forEach((p) => {
      const paragraph = document.createElement('bd-p');
      paragraph.setAttribute('appearance', 'regular');
      paragraph.append(...p.childNodes);
      feature.append(paragraph);
    });
  copy?.querySelectorAll('a').forEach((a) => feature.append(toButton(a)));

  panel.append(feature);
  return panel;
};

async function decorateDs(block, options) {
  if (options) {
    // eslint-disable-next-line no-param-reassign
    block = block.querySelector('.block');
    block.closest('.section').classList.add('we-container');
  } else {
    wrapSectionInDsSection(block);
  }
  // the legacy tabs' styles hang off this section class: off it, so none of
  // them reach the design system's markup
  block.closest('.section')?.classList.remove('tabs-component-container');

  const [titleRow, subtitleRow, tabsRow, ...panelRows] = block.children;
  const header = buildHeader(titleRow, subtitleRow, block.closest('.section'));
  const group = document.createElement('bd-tab-group');
  const tabs = [...(tabsRow?.children || [])].map(buildTab);
  group.append(...tabs, ...panelRows.slice(0, tabs.length)
    .map((row, index) => buildPanel(row, index, block.classList.contains('image-left'))));
  // a group without a visible title is named by its header's heading, or by nothing
  if (header?.querySelector('bd-h')) group.setAttribute('label', text(header.querySelector('bd-h')));

  const content = document.createDocumentFragment();
  if (header) content.append(header);
  content.append(group);
  try {
    // loaded here, so the legacy tabs never fetch the design system
    const { load } = await import('@repobit/dex-system-design/loader');
    await load(content);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('tabs-component: DSN import failed, keeping the authored content', err);
    return;
  }
  block.replaceChildren(content);

  window.dispatchEvent(new CustomEvent('shadowDomLoaded'), {
    bubbles: true,
    composed: true, // This allows the event to cross the shadow DOM boundary
  });
}

/*
 * The site's own tabs, as on main: every variant but `image-left`.
 */
function decorateLegacy(block, options) {
  if (options) {
    // eslint-disable-next-line no-param-reassign
    block = block.querySelector('.block');
    const blockParent = block.closest('.section');
    blockParent.classList.add('we-container');
  }

  const parentSelector = block.closest('.section');
  // eslint-disable-next-line no-unused-vars
  const metaData = parentSelector.dataset;
  const [title, subtitle, tabsTitle, ...sections] = block.children;

  title.classList.add('title-class');
  subtitle.classList.add('subtitle-class');
  // Add class 'tabs-container' to the first div
  tabsTitle.classList.add('tabs-container');

  // Get the container for the buttons
  const container = block.querySelector('.tabs-container');

  // Check if the container exists
  if (container) {
    const divs = container.querySelectorAll(':scope > div');
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'buttons-container';

    // Loop through each div to create buttons
    divs.forEach((div, index) => {
      const button = document.createElement('button');
      if (index === 0) button.classList.add('selected');

      // Tab labels are image-only. If the authored tab image has no alt text,
      // use the corresponding card logo's alt text as the accessible label.
      const tabImage = div.querySelector('img');
      const cardImage = sections[index]?.querySelector('img');
      const tabAlt = tabImage?.getAttribute('alt')?.trim();
      const cardAlt = cardImage?.getAttribute('alt')?.trim();
      if (tabImage && !tabAlt && cardAlt) tabImage.setAttribute('alt', cardAlt);

      button.append(...div.childNodes);
      button.addEventListener('click', () => {
        // Remove 'selected' class from all buttons
        const buttons = block.querySelectorAll('.tabs-container button');
        buttons.forEach((btn) => btn.classList.remove('selected'));

        // Add 'selected' class to the clicked button
        button.classList.add('selected');

        // Hide all card-container elements
        const cardContainers = block.querySelectorAll('.card-container');
        cardContainers.forEach((card) => card.classList.add('hide'));

        // Show the corresponding card-container element based on the index
        sections[index].classList.remove('hide');
      });

      buttonsContainer.appendChild(button);
    });

    // the trusted variant lays the tabs out in even rows from their count
    buttonsContainer.style.setProperty('--tab-count', divs.length);
    container.replaceChildren(buttonsContainer);
  } else {
    // eslint-disable-next-line no-console
    console.error('Container not found');
  }

  // click on the next element every 5 seconds
  // setInterval(() => {
  //   const buttons = block.querySelectorAll('.tabs-container button');
  //   const selectedButton = block.querySelector('.tabs-container button.selected');
  //   const buttonIndex = Array.from(buttons).indexOf(selectedButton);
  //   const nextIndex = (buttonIndex + 1) % buttons.length;
  //   buttons[nextIndex].click();
  // }, 6000);

  // Add classes to each card-container and hide all but the first one
  sections.forEach((element, index) => {
    element.classList.add('card-container');
    if (index === 0) {
      element.classList.add('show');
    }
    if (index !== 0) {
      element.classList.add('hide');
    }

    // Add classes to children divs
    const photoDiv = element.querySelector('div:nth-child(1)');
    const textDiv = element.querySelector('div:nth-child(2)');
    photoDiv.classList.add('left');
    textDiv.classList.add('right');
  });
  window.dispatchEvent(new CustomEvent('shadowDomLoaded'), {
    bubbles: true,
    composed: true, // This allows the event to cross the shadow DOM boundary
  });
}

export default function decorate(block, options) {
  const target = options ? block.querySelector('.block') : block;
  if (target?.classList.contains('image-left')) return decorateDs(block, options);
  return decorateLegacy(block, options);
}
