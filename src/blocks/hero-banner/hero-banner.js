// Description: Hero Banner block - the product page hero (dex-core "herobanners"),
// the redesign of hero-dropdown, which stays as it is for the pages not yet moved
import { UserAgent } from '@repobit/dex-utils';
import { AdobeDataLayerService, ButtonClickEvent } from '@repobit/dex-data-layer';
import { load } from '@repobit/dex-system-design/loader';
import page from '../../scripts/page.js';

import {
  createTag,
  fullWidthOnPhone,
  wrapChildrenWithStoreContext,
  wrapSectionInDsSection,
  generatePageLoadStartedName,
} from '../../scripts/utils/utils.js';

import { openModal } from '../../scripts/scripts.js';

/*
 * Authored content, one cell:
 *   picture                  the media panel
 *   heading before the h1    the product name (e.g. "Bitdefender Ultimate Security")
 *   paragraph before the h1  a badge over the title ("Introducing a new approach to
 *                            security"); in the blue look, the eyebrow's words instead
 *   h1                       the value prop. A hero further down the page, which may not
 *                            take the page's one h1, has an h2 instead, drawn the same
 *   anything until {Dropdown} the description
 *   {Dropdown}               where the price and the CTAs go
 *   anything after it         the disclaimer
 *   paragraphs of pictures    award marks
 *   paragraphs of a link      extra CTAs (decorateButtons has already made them a.button)
 *
 * Section metadata:
 *   Dropdown          product codes, id/devices/years, comma separated. One product: a price,
 *                     no dropdown. Two or more: a dropdown. None: no price at all
 *   productNames      one per product, "name | details", the details line under the dropdown
 *   signature         "Trusted. Always.", the eyebrow, or over the image in the product look
 *   buyButtonText, discountText, secondButtonText, secondButtonLink, trialDuration,
 *   Hardcoded-link, Microsoft-edge-link, Links-open-in-new-tab   as in hero-dropdown
 *
 * The look follows the content: a product name or a single product gives the product look
 * (white, the signature over the image), otherwise it is the card look (grey card, signature
 * as the eyebrow). The block classes `product` and `card` force one. `blue` and `framed`
 * are the design system's bd-hero-card, which draws the card and sizes every part: `blue`
 * is background="brand" (Figma 1179:4893), the card on the brand fill with the signature
 * closing the copy; `framed` is appearance="framed" (Figma 1179:4660), the image in its own
 * frame. This block only hands the authored parts to the card's slots.
 *
 * Text, controls and the badge are dex-system-design atoms (bd-h, bd-p, bd-select,
 * bd-button, bd-badge), each drawn by its own attributes; the layout around them is this
 * block's, on the design system's page column and tokens. The hero is drawn without
 * waiting for them: it is the LCP, and they take a second to download on mobile, so the
 * CSS draws each host as it will render until it is defined (the `v4 gap:` rules there).
 */

const DROPDOWN_MARKER = /^\{\s*dropdown\s*\}$/i;

// Resolves once the atom is defined and has rendered its shadow root
const whenRendered = (atom) => customElements.whenDefined(atom.localName)
  .then(() => atom.updateComplete);

// the codes look like ps_i/5/1; anything without the three parts is not a product
function parseProducts(raw = '') {
  return raw.split(',')
    .map((code) => code.trim())
    .filter(Boolean)
    .map((code) => {
      const [productId, devices, subscription] = code.split('/').map((part) => part.trim());
      return { productId, devices, subscription };
    })
    .filter(({ productId, devices, subscription }) => productId && devices && subscription);
}

function parseProductNames(raw = '') {
  return raw.split(',').map((entry) => {
    const [name = '', details = ''] = entry.split('|').map((part) => part.trim());
    return { name, details };
  });
}

const isPicturesOnly = (el) => el.tagName === 'P' && el.querySelector('picture')
  && !el.textContent.trim();

/*
 * A paragraph of links and nothing else is a row of buttons. decorateButtons only makes a
 * button of a link alone in its paragraph; hero-aem pages put two in one, which it leaves
 * as plain links. Like decorateButtons, a bare URL or an image link is not a button.
 */
const isButtonLink = (a) => a.href !== a.textContent && !a.querySelector('img');

const isButtonsOnly = (el) => {
  const links = [...el.querySelectorAll('a')];
  if (el.tagName !== 'P' || !links.length || !links.every(isButtonLink)) return false;
  const rest = links.reduce((text, a) => text.replace(a.textContent, ''), el.textContent);
  return !rest.trim();
};

// The atom's slot keeps the authored inline markup (links, line breaks, emphasis)
function toAtom(tagName, source, attributes = {}) {
  const atom = createTag(tagName, attributes);
  atom.append(...source.childNodes);
  if (source.id) atom.id = source.id;
  return atom;
}

/*
 * A CTA is a bd-button with an href: accent (red) for the buy button, tertiary (blue
 * outline) for the other, at the button's own responsive size. It runs across the column
 * on a phone and hugs its label from md (fullWidthOnPhone). Its anchor is in the shadow
 * root, so:
 *  - the store only fills a buy link in when the host carries data-bd-watch-shadow, and
 *    only looks into a shadow root when the host is added to the page. The host is usually
 *    added before the atom has upgraded, so it is put back in place once it has rendered;
 *  - a fragment link opens a modal from a click on the host, as detectModalButtons
 *    does for a light-DOM a.button.modal.
 */
function createCta({
  text, href, primary, buyLink, trialDuration, keepModal = false,
}) {
  const cta = createTag('bd-button', {
    class: `hero-banner__cta hero-banner__cta--${primary ? 'primary' : 'secondary'}`,
    appearance: primary ? 'accent' : 'tertiary',
  });
  cta.textContent = text;
  fullWidthOnPhone(cta);

  if (buyLink) {
    cta.buyLink = true;
    cta.setAttribute('data-bd-watch-shadow', '');
    whenRendered(cta).then(() => {
      // the atom marks its anchor as a buy link with no value; a trial needs the duration on it
      const anchor = cta.shadowRoot?.querySelector('a');
      if (anchor && trialDuration) anchor.dataset.storeBuyLink = trialDuration;
      if (cta.isConnected) cta.parentNode.insertBefore(cta, cta.nextSibling);
    });
  } else if (href?.includes('/fragments/')) {
    cta.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(href, keepModal);
    });
  } else if (href) {
    cta.href = href;
  }
  return cta;
}

function buildCtas(settings) {
  const {
    buybuttontext = 'Buy Now', secondbuttontext, secondbuttonlink,
    hardcodedLink, microsoftEdgeLink, trialDuration, hasProduct,
  } = settings;
  const ctas = createTag('div', { class: 'hero-banner__ctas' });

  let primaryHref = hardcodedLink;
  if (hardcodedLink && microsoftEdgeLink && UserAgent.browser === 'edge') primaryHref = microsoftEdgeLink;
  // without a product the store has no buy link to give, so only a hardcoded one makes a button
  if (primaryHref || hasProduct) {
    ctas.append(createCta({
      text: buybuttontext,
      href: primaryHref,
      primary: true,
      buyLink: !primaryHref,
      trialDuration,
    }));
  }

  if (secondbuttontext && secondbuttonlink) {
    ctas.append(createCta({ text: secondbuttontext, href: secondbuttonlink }));
  }

  return ctas;
}

function buildPriceBox(product, details, settings) {
  const box = createTag('div', { class: 'hero-banner__offer await-loader' });

  if (details) box.append(createTag('bd-p', { class: 'hero-banner__details', appearance: 'small' }, details));

  // the store renders into light-DOM nodes, which the atoms slot. The struck price and the
  // discount are drawn as bd-product-hero draws them: body-regular at medium weight in
  // muted ink, and a large success badge on its fill
  box.insertAdjacentHTML('beforeend', `
    <div class="hero-banner__price">
      <div class="hero-banner__was" data-store-render data-store-hide="!it.option.price.discounted" data-store-hide-type="visibility">
        <bd-p class="hero-banner__full" appearance="regular" font-weight="medium" color="muted"><s data-store-render data-store-price="full"></s></bd-p>
        <bd-badge class="hero-banner__badge" variant="success" appearance="fill" size="lg"><span data-store-render data-store-discount="percentage"></span> ${settings.discounttext || 'OFF'}</bd-badge>
      </div>
      <p class="hero-banner__final"><span data-store-render data-store-price="discounted||full"></span></p>
    </div>
  `);

  box.append(buildCtas({ ...settings, hasProduct: true }));

  wrapChildrenWithStoreContext(box, {
    productId: product.productId,
    devices: product.devices,
    subscription: product.subscription,
    storeEvent: 'all',
  });

  return box;
}

/*
 * bd-select takes its options as bd-select-option children, each valued by its label, and
 * reports the chosen value, so the labels have to be unique to map back to a product.
 */
function buildSelector(products, names, accessibleName, boxes) {
  const labels = [];
  products.forEach((product, index) => {
    const { name, details } = names[index] || {};
    let label = name || product.productId;
    if (labels.includes(label) && details) label = `${label} - ${details}`;
    if (labels.includes(label)) label = `${label} (${index + 1})`;
    labels.push(label);
  });

  const dropdown = createTag('bd-select', {
    class: 'hero-banner__select',
    name: 'hero-banner-product',
  });
  // data the atom draws as native options; until it renders, the CSS shows the first
  dropdown.append(...labels.map((label) => {
    const option = createTag('bd-select-option', { value: label });
    option.textContent = label;
    return option;
  }));
  [dropdown.value] = labels;

  dropdown.addEventListener('change', (e) => {
    const chosen = labels.indexOf(e.target.value);
    boxes.forEach((box, index) => {
      box.hidden = index !== chosen;
    });
  });

  // the design draws no label, so the description (or the h1) names the field;
  // bd-select passes aria-label to the native select a screen reader focuses
  if (accessibleName) dropdown.setAttribute('aria-label', accessibleName);

  const selector = createTag('div', { class: 'hero-banner__selector' });
  selector.append(dropdown);
  return selector;
}

// The authored cell, split into the parts the design places
function readContent(cell) {
  const nodes = [...cell.children];
  // the title: the page's h1, or an h2 in a hero lower down the page
  const h1 = cell.querySelector('h1') || cell.querySelector(':scope > h2');
  const picture = cell.querySelector('picture');
  const h1Index = nodes.indexOf(h1);

  const before = h1Index > 0 ? nodes.slice(0, h1Index) : [];
  const productName = before.reverse().find((el) => /^H[2-6]$/.test(el.tagName)) || null;
  // a paragraph of words before the title, the badge over it
  const badge = before.find((el) => el.tagName === 'P' && el.textContent.trim()
    && !el.querySelector('picture') && !isButtonsOnly(el)) || null;

  const after = h1Index >= 0 ? nodes.slice(h1Index + 1) : nodes;
  const markerIndex = after.findIndex((el) => DROPDOWN_MARKER.test(el.textContent.trim()));
  const body = markerIndex >= 0 ? after.slice(0, markerIndex) : after;
  const tail = markerIndex >= 0 ? after.slice(markerIndex + 1) : [];

  const isHeroPicture = (el) => picture && el.contains(picture);
  const marks = [...body, ...tail].filter((el) => isPicturesOnly(el) && !isHeroPicture(el));
  const ctas = [...body, ...tail].filter(isButtonsOnly);
  const rest = (list) => list.filter((el) => !marks.includes(el) && !ctas.includes(el)
    && !isHeroPicture(el));

  return {
    h1,
    picture,
    productName,
    badge,
    description: rest(body),
    disclaimer: rest(tail),
    marks,
    ctas,
  };
}

function buildMedia(picture, signature, isProductLook) {
  const media = createTag('div', { class: 'hero-banner__media' });
  if (!picture) return media;

  const img = picture.querySelector('img');
  if (img) {
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
  }
  media.append(picture);

  // the product look puts the signature over the image, on a brand scrim
  if (isProductLook && signature) {
    media.append(
      createTag('div', { class: 'hero-banner__scrim', 'aria-hidden': 'true' }),
      createTag('p', { class: 'hero-banner__signature' }, signature),
    );
  }
  return media;
}

// An authored button link: bold is the red one, italic or plain the outline one
function authoredCta(link) {
  // detectModalButtons has already moved a fragment link's href to `location`
  const href = link.getAttribute('href') || link.getAttribute('location');
  return createCta({
    text: link.textContent.trim(),
    href,
    primary: link.classList.contains('primary') || !!link.closest('strong'),
    keepModal: link.dataset.stopAutomaticModalRefresh === 'true',
  });
}

async function loadAtoms(block) {
  try {
    await load(block);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('hero-banner: DSN import failed, continuing with native rendering', err);
  }
}

// Word bolds a heading whole; used as the description it is body copy, so the bold goes
function unbold(el) {
  el.querySelectorAll('strong, b').forEach((bold) => bold.replaceWith(...bold.childNodes));
  return el;
}

/*
 * The blue and framed cards: the design system's bd-hero-card draws the card, the image
 * and the type of every part; the block puts the authored parts in its slots.
 */
function buildHeroCard(block, content, products, names, settings, { isBlue }) {
  const { signature } = settings;
  const card = createTag('bd-hero-card', isBlue ? { background: 'brand' } : { appearance: 'framed' });

  if (!isBlue && signature) card.append(createTag('span', { slot: 'eyebrow' }, signature));
  if (content.badge) {
    card.append(isBlue
      ? toAtom('bd-p', content.badge, { slot: 'badge', class: 'hero-banner__kicker' })
      : toAtom('bd-badge', content.badge, {
        slot: 'badge', class: 'hero-banner__tag', variant: 'brand', appearance: 'fill', size: 'lg',
      }));
  }
  if (content.productName) {
    card.append(toAtom('bd-h', content.productName, {
      slot: 'badge',
      class: 'hero-banner__product',
      as: content.productName.tagName.toLowerCase(),
      'visual-level': 'h4',
      color: 'primary',
    }));
  }
  if (content.h1) {
    // the card sets the title's size; the authored level stays
    card.append(toAtom('bd-h', content.h1, {
      slot: 'title', class: 'hero-banner__title', as: content.h1.tagName.toLowerCase(),
    }));
  }

  // the blue card's first paragraph is its description, the rest its facts
  content.description.forEach((el, index) => card.append(toAtom(
    'bd-p',
    /^H[1-6]$/.test(el.tagName) ? unbold(el) : el,
    { slot: isBlue && index > 0 ? 'facts' : 'description' },
  )));

  if (products.length) {
    const boxes = products.map((product, index) => {
      const box = buildPriceBox(product, names[index]?.details, settings);
      box.hidden = index > 0;
      return box;
    });
    if (products.length > 1) {
      const accessibleName = (content.description[0] || content.h1)?.textContent.trim();
      card.append(buildSelector(products, names, accessibleName, boxes));
    }
    card.append(...boxes);
  } else {
    card.append(...[...buildCtas({ ...settings, hasProduct: false }).children]);
  }

  content.ctas.flatMap((paragraph) => [...paragraph.querySelectorAll('a')])
    .map(authoredCta)
    .forEach((cta) => {
      // on the brand fill the outline button is the white one
      if (isBlue && cta.classList.contains('hero-banner__cta--secondary')) cta.setAttribute('appearance', 'white');
      card.append(cta);
    });
  // a CTA outside a price box is one of the card's actions
  card.querySelectorAll(':scope > bd-button').forEach((cta) => { cta.slot = 'actions'; });

  content.disclaimer.forEach((el) => {
    const line = toAtom('bd-p', el);
    // a line that opens on an icon is a row: the icon, then the words beside it
    const icon = line.firstElementChild;
    const leads = icon?.matches('span.icon') && ![...line.childNodes]
      .slice(0, [...line.childNodes].indexOf(icon))
      .some((node) => node.textContent.trim());
    if (!leads) {
      line.slot = 'caption';
      card.append(line);
      return;
    }
    const row = createTag('div', { slot: 'caption' });
    row.append(icon, line);
    card.append(row);
  });

  if (isBlue && signature) card.append(createTag('span', { slot: 'footer' }, signature));

  content.marks.forEach((paragraph) => paragraph.querySelectorAll('picture')
    .forEach((picture) => {
      picture.slot = 'marks';
      card.append(picture);
    }));

  if (content.picture) {
    const img = content.picture.querySelector('img');
    if (img) {
      img.loading = 'eager';
      img.setAttribute('fetchpriority', 'high');
    }
    content.picture.slot = 'media';
    card.append(content.picture);
  }

  block.replaceChildren(card);
}

// The product and plain card looks: the block's own panel, the copy beside the media
function buildPanel(block, content, products, names, settings, isProductLook) {
  const { signature } = settings;
  const copy = createTag('div', { class: 'hero-banner__content' });

  // the card's signature is its eyebrow
  if (!isProductLook && signature) {
    copy.append(createTag('p', { class: 'hero-banner__eyebrow' }, signature));
  }
  if (content.badge) {
    copy.append(toAtom('bd-badge', content.badge, {
      class: 'hero-banner__tag', variant: 'brand', appearance: 'fill', size: 'lg',
    }));
  }
  if (content.productName) {
    // the authored level stays: the page owns the outline. The name is drawn at the h4 role
    // in brand ink, as bd-product-hero draws its product name over the title
    copy.append(toAtom('bd-h', content.productName, {
      class: 'hero-banner__product',
      as: content.productName.tagName.toLowerCase(),
      'visual-level': 'h4',
      color: 'primary',
    }));
  }
  if (content.h1) {
    // the page's one h1, drawn at the h1 role; an h2 title keeps its level and that look
    const level = content.h1.tagName.toLowerCase();
    copy.append(toAtom('bd-h', content.h1, {
      class: 'hero-banner__title',
      as: level,
      ...(level !== 'h1' ? { 'visual-level': 'h1' } : {}),
    }));
  }

  if (content.description.length) {
    const description = createTag('div', { class: 'hero-banner__description' });
    // Figma draws the description as body text, so a heading used as one becomes a paragraph
    description.append(...content.description.map((el) => toAtom(
      'bd-p',
      /^H[1-6]$/.test(el.tagName) ? unbold(el) : el,
    )));
    copy.append(description);
  }

  if (products.length) {
    const boxes = products.map((product, index) => {
      const box = buildPriceBox(product, names[index]?.details, settings);
      box.hidden = index > 0;
      return box;
    });

    if (products.length > 1) {
      // the dropdown is named by what the hero asks the visitor to pick
      const accessibleName = (content.description.length
        ? copy.querySelector('.hero-banner__description')
        : copy.querySelector('.hero-banner__title'))?.textContent.trim();
      copy.append(buildSelector(products, names, accessibleName, boxes));
    }
    copy.append(...boxes);
  } else {
    const ctas = buildCtas({ ...settings, hasProduct: false });
    if (ctas.children.length) copy.append(ctas);
  }

  if (content.ctas.length) {
    const authored = createTag('div', { class: 'hero-banner__ctas hero-banner__ctas--authored' });
    authored.append(...content.ctas.flatMap((paragraph) => [...paragraph.querySelectorAll('a')])
      .map(authoredCta));
    copy.append(authored);
  }

  if (content.disclaimer.length) {
    const disclaimer = createTag('div', { class: 'hero-banner__disclaimer' });
    disclaimer.append(...content.disclaimer.map((el) => {
      // the small print
      const line = toAtom('bd-p', el, { appearance: 'xsmall', color: 'muted' });
      // a line that opens on an icon is a row: the icon, then the words centred beside it
      const icon = line.firstElementChild;
      const leads = icon?.matches('span.icon') && ![...line.childNodes]
        .slice(0, [...line.childNodes].indexOf(icon))
        .some((node) => node.textContent.trim());
      if (!leads) return line;
      const row = createTag('div', { class: 'hero-banner__note' });
      row.append(icon, line);
      return row;
    }));
    copy.append(disclaimer);
  }

  if (content.marks.length) {
    const marks = createTag('div', { class: 'hero-banner__marks' });
    content.marks.forEach((paragraph) => marks.append(...paragraph.querySelectorAll('picture')));
    copy.append(marks);
  }

  // the block is the design system's page column (styles.css), on the edges of the
  // design-system sections around it; the panel inside holds the copy and the image
  block.classList.add('ds-page-column');
  const panel = createTag('div', { class: 'hero-banner__panel' });
  panel.append(copy, buildMedia(content.picture, signature, isProductLook));
  block.replaceChildren(panel);
}

export default async function decorate(block) {
  // the section on the design system's rhythm, both insets kept: neither look is a band
  // that must meet the site menu (the card sits inside the page column, the product look
  // has no ground), so the hero stands the section inset clear of it like any section
  wrapSectionInDsSection(block);

  const section = block.closest('.section');
  const settings = { ...(section?.dataset || {}) };
  const { hardcodedLink, linksOpenInNewTab } = settings;

  const cell = block.querySelector(':scope > div > div') || block;
  const content = readContent(cell);
  const products = parseProducts(settings.dropdown);
  const names = parseProductNames(settings.productnames);

  // the single-product hero carries the signature on its image, with or without a name
  const isProductLook = block.classList.contains('product')
    || (!block.classList.contains('card') && (!!content.productName || products.length === 1));
  block.classList.add(isProductLook ? 'hero-banner--product' : 'hero-banner--card');
  if (!content.picture) block.classList.add('hero-banner--no-media');

  const isBlue = !isProductLook && block.classList.contains('blue');
  if (isBlue) block.classList.add('hero-banner--blue');
  const isFramed = !isProductLook && !isBlue && block.classList.contains('framed');
  if (isFramed) block.classList.add('hero-banner--framed');

  if (isBlue || isFramed) {
    // the card draws the hero, so it is defined before the hero shows; its atoms wait
    // for the image, as below
    await import('@repobit/dex-system-design/hero-card');
    buildHeroCard(block, content, products, names, settings, { isBlue });
  } else {
    buildPanel(block, content, products, names, settings, isProductLook);
  }

  // the image is the LCP: on a slow connection the atoms would share its bandwidth, so they
  // load once it has, and until then the CSS draws them
  const img = block.querySelector('img[fetchpriority="high"]');
  if (img && !img.complete) {
    img.addEventListener('load', () => loadAtoms(block), { once: true });
    img.addEventListener('error', () => loadAtoms(block), { once: true });
  } else loadAtoms(block);

  if (hardcodedLink && page.name === 'web-sage') {
    block.addEventListener('click', (e) => {
      if (!e.target.closest('.hero-banner__cta--primary')) return;
      const clickEvent = new ButtonClickEvent('click', { asset: 'get it free' });
      clickEvent.eventInfo = { page: generatePageLoadStartedName() };
      AdobeDataLayerService.push(clickEvent);
    });
  }

  if (linksOpenInNewTab) {
    block.querySelectorAll('bd-button.hero-banner__cta').forEach((cta) => {
      // leave anchors and store buy links as they are
      if (cta.href && !cta.href.includes('#')) cta.target = '_blank';
    });
  }
}
