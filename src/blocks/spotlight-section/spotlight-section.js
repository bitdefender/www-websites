import { load } from '@repobit/dex-system-design/loader';
import { decorateIcons } from '../../scripts/lib-franklin.js';
import { slotIcon, wrapSectionInDsSection } from '../../scripts/utils/utils.js';

/*
 * Section Metadata Style selects the design-system component. The default
 * is a two-column bd-spotlight: [title, buttons] [logo, description, buttons].
 */

const toImg = (src, alt) => {
  const img = document.createElement('bd-img');
  img.setAttribute('src', src);
  img.setAttribute('alt', alt);
  return img;
};

/** The logo, as a bd-img the band sizes. */
const getIcon = (block) => {
  const image = block.querySelector('img');
  const src = image && (image.currentSrc || image.getAttribute('src'));
  if (src) return toImg(src, image.getAttribute('alt') || '');

  const icon = block.querySelector('[class*="icon-"]');
  const iconName = icon && Array.from(icon.classList)
    .find((className) => className.startsWith('icon-'))
    ?.substring(5);
  const iconMarker = block.textContent.match(/:([a-z0-9-]+):/i);
  const markerName = iconMarker?.[1];

  if (!iconName && !markerName) return null;
  return toImg(`/common/icons/${iconName || markerName}.svg`, '');
};

const getContentCells = (block, heading) => {
  const headingCell = heading && [...block.querySelectorAll('div')].find(
    (cell) => cell.contains(heading) && cell.parentElement?.parentElement === block,
  );
  const row = headingCell?.parentElement;
  const descriptionCell = row && [...row.children].find(
    (cell) => cell !== headingCell && cell.textContent.trim(),
  );

  return { headingCell, descriptionCell };
};

const getDescription = (block, heading, descriptionCell) => {
  const description = descriptionCell || [...block.querySelectorAll('p')].find(
    (paragraph) => paragraph.textContent.trim(),
  );

  if (!description) return '';

  const cleanedDescription = description.cloneNode(true);
  cleanedDescription.querySelectorAll(
    'svg, picture, img, [class*="icon-"], .button-container, a.button',
  ).forEach(
    (element) => element.remove(),
  );
  return cleanedDescription.textContent
    .replace(/:[a-z0-9-]+:/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/* A column's buttons, white on the band: the title column's first one
   filled, the rest and the description column's outlined. */
const appendButtons = (banner, cell, slot) => {
  if (!cell) return;

  cell.querySelectorAll('.button-container a, a.button').forEach((link, index) => {
    const button = document.createElement('bd-button');
    button.setAttribute('slot', slot);
    button.setAttribute('href', link.getAttribute('href') || '');
    button.setAttribute(
      'appearance',
      slot === 'description-actions' || index > 0 || link.classList.contains('secondary')
        ? 'outline-white'
        : 'white',
    );
    button.setAttribute('size', 'sm');
    button.textContent = link.textContent.trim();
    banner.append(button);
  });
};

const buildSpotlight = (block) => {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const { headingCell, descriptionCell } = getContentCells(block, heading);
  const description = getDescription(block, heading, descriptionCell);
  const spotlightSection = document.createElement('bd-spotlight');
  const title = heading?.textContent.trim();

  if (title) {
    // the band's title, a page section's h2; the band sets its size and ink
    const titleHeading = document.createElement('bd-h');
    titleHeading.slot = 'title';
    titleHeading.setAttribute('as', 'h2');
    titleHeading.textContent = title;
    spotlightSection.append(titleHeading);
  }
  if (description) {
    const descriptionText = document.createElement('bd-p');
    descriptionText.slot = 'description';
    descriptionText.textContent = description;
    spotlightSection.append(descriptionText);
  }

  const icon = getIcon(block);
  if (icon) {
    icon.slot = 'icon';
    spotlightSection.append(icon);
  }

  // the buttons under the title, then those under the description
  appendButtons(spotlightSection, headingCell, 'actions');
  appendButtons(spotlightSection, descriptionCell, 'description-actions');

  return spotlightSection;
};

const headingSelector = 'h1, h2, h3, h4, h5, h6';

const buildTitle = (source) => {
  const title = document.createElement('bd-h');
  title.slot = 'title';
  title.setAttribute('as', source.tagName.toLowerCase());
  title.innerHTML = source.innerHTML;
  return title;
};

const setCornerFallbackDimensions = (media, svg) => {
  if (!svg || svg.hasAttribute('width') || svg.hasAttribute('height')) return;

  const viewBox = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (viewBox.length !== 4 || !viewBox.every(Number.isFinite)
    || viewBox[2] <= 0 || viewBox[3] <= 0) {
    // eslint-disable-next-line no-console
    console.warn('spotlight-section: corner SVG has no dimensions or valid viewBox', media.getAttribute('src'));
    return;
  }

  // Use the drawing's units as fallback pixels, not the browser's default SVG sizing.
  media.setAttribute('width', String(viewBox[2]));
  media.setAttribute('height', String(viewBox[3]));
};

const mediaFrom = (cell, slot) => {
  const icon = cell.querySelector('span.icon');
  const name = icon && [...icon.classList].find((value) => value.startsWith('icon-'))?.slice(5);
  const image = cell.querySelector('img');
  const src = name ? `/common/icons/${name}.svg` : image?.getAttribute('src');
  if (!src) return null;

  const media = document.createElement('bd-img');
  media.slot = slot;
  media.setAttribute('src', src);
  media.setAttribute('alt', '');
  media.setAttribute('fit', slot === 'icon' ? 'contain' : 'cover');
  media.setAttribute('radius', 'none');
  if (slot === 'icon') {
    media.setAttribute('width', '56');
    media.setAttribute('height', '56');
  } else {
    setCornerFallbackDimensions(media, icon?.querySelector('svg'));
  }
  return media;
};

const buildIconCorners = async (block) => {
  const banner = document.createElement('bd-icon-columns-banner');
  const [header, ...rows] = block.children;
  if (!header) return banner;

  const icons = [...header.querySelectorAll('span.icon')];
  if (icons.some((icon) => !icon.querySelector('svg'))) await decorateIcons(header);

  const heading = [...header.querySelectorAll(headingSelector)]
    .find((element) => element.textContent.trim() && !element.querySelector('span.icon'));
  if (heading) banner.append(buildTitle(heading));

  const cells = [...header.children];
  const headingIndex = cells.findIndex((cell) => cell.contains(heading));
  cells.forEach((cell, index) => {
    if (heading && cell.contains(heading)) return;
    const end = !!cell.querySelector('.icon-corner-right')
      || (headingIndex !== -1 && index > headingIndex);
    const media = mediaFrom(cell, end ? 'corner-end' : 'corner-start');
    if (media) banner.append(media);
  });

  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      if (!cell.querySelector('span.icon, img') && !cell.textContent.trim()) return;
      const item = document.createElement('bd-icon-columns-banner-item');
      const media = mediaFrom(cell, 'icon');
      if (media) item.append(media);
      const title = [...cell.querySelectorAll(headingSelector)]
        .find((element) => element.textContent.trim() && !element.querySelector('span.icon'));
      if (title) item.append(buildTitle(title));
      cell.querySelectorAll('p').forEach((paragraph) => {
        if (paragraph.querySelector('span.icon, picture') || !paragraph.textContent.trim()) return;
        const description = document.createElement('bd-p');
        description.slot = 'description';
        description.innerHTML = paragraph.innerHTML;
        item.append(description);
      });
      banner.append(item);
    });
  });

  return banner;
};

const VIDEO_EXTS = /\.(mp4|webm|ogg)(\?.*)?$/i;
const YOUTUBE_RE = /(?:youtube\.com|youtu\.be)/i;
const IFRAME_SRC_RE = /<iframe[^>]+\bsrc=["']([^"']+)["']/i;

const isMediaCell = (cell) => !!(
  cell.querySelector('picture, video, iframe')
    || VIDEO_EXTS.test(cell.textContent.trim())
    || YOUTUBE_RE.test(cell.textContent.trim())
);

const buildMediaSlot = (cell) => {
  const picture = cell.querySelector('picture');
  const iframe = cell.querySelector('iframe');
  const video = cell.querySelector('video');

  let videoSrc = null;
  if (iframe) {
    videoSrc = iframe.getAttribute('src');
  } else if (video) {
    videoSrc = video.getAttribute('src');
  } else {
    const urlText = cell.textContent.trim();
    const iframeMatch = IFRAME_SRC_RE.exec(urlText);
    if (iframeMatch) {
      [, videoSrc] = iframeMatch;
    } else if (VIDEO_EXTS.test(urlText) || YOUTUBE_RE.test(urlText)) {
      videoSrc = urlText;
    }
  }

  if (videoSrc) {
    const thumbImg = picture?.querySelector('img');
    // use bd-video-player only for YouTube or when a thumb is available
    if (YOUTUBE_RE.test(videoSrc) || thumbImg) {
      const player = document.createElement('bd-video-player');
      player.setAttribute('slot', 'media');
      player.setAttribute('src', videoSrc);
      // bd-video-player names nothing itself: the thumbnail's alt, the play and
      // close controls, and the frame
      if (thumbImg) {
        player.setAttribute('thumb', thumbImg.src);
        player.setAttribute('thumb-alt', thumbImg.alt || 'Video preview');
        player.setAttribute('play-label', 'Play video');
        player.setAttribute('close-label', 'Close video');
      }
      if (YOUTUBE_RE.test(videoSrc)) player.setAttribute('video-title', 'Video player');
      return player;
    }

    const vid = document.createElement('video');
    vid.setAttribute('src', videoSrc);
    vid.setAttribute('controls', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('slot', 'media');
    return vid;
  }

  if (picture) {
    const clone = picture.cloneNode(true);
    clone.setAttribute('slot', 'media');
    return clone;
  }

  return null;
};

const buildListItem = (li) => {
  const bdLi = document.createElement('bd-li');
  bdLi.setAttribute('appearance', 'bullet');
  bdLi.setAttribute('size', 'md');
  const bdP = document.createElement('bd-p');
  bdP.setAttribute('appearance', 'regular');
  bdP.innerHTML = li.innerHTML;
  bdLi.appendChild(bdP);
  return bdLi;
};

const buildList = (listEl) => {
  const bdList = document.createElement('bd-list');
  bdList.setAttribute('type', listEl.tagName === 'OL' ? 'ordered' : 'unordered');
  bdList.setAttribute('spacing', 'md');
  bdList.setAttribute('appearance', 'default');
  bdList.setAttribute('orientation', 'vertical');
  Array.from(listEl.querySelectorAll(':scope > li')).forEach((li) => {
    bdList.appendChild(buildListItem(li));
  });
  return bdList;
};

// the body: bd-features-tab's default slot takes its atoms as they are
const buildContent = (cell, headingEl) => {
  const atoms = [];

  Array.from(cell.children).forEach((child) => {
    if (headingEl && (child === headingEl || child.contains(headingEl))) return;
    if (child.classList.contains('button-container')) return;

    if (child.tagName === 'UL' || child.tagName === 'OL') {
      atoms.push(buildList(child));
      return;
    }

    if ((child.tagName === 'P' || child.tagName === 'DIV') && child.textContent.trim()) {
      const bdP = document.createElement('bd-p');
      bdP.setAttribute('appearance', 'regular');
      bdP.innerHTML = child.innerHTML;
      atoms.push(bdP);
    }
  });

  return atoms;
};

const buildActions = (cell) => {
  const anchor = cell.querySelector('.button-container a');
  if (!anchor) return null;

  const bdBtn = document.createElement('bd-button');
  bdBtn.setAttribute('slot', 'actions');
  bdBtn.setAttribute('href', anchor.getAttribute('href') || '#');
  // the accent fill a conversion CTA takes, unless the author made the button
  // secondary; its size is bd-button's responsive default
  bdBtn.setAttribute('appearance', anchor.classList.contains('secondary') ? 'secondary' : 'accent');
  bdBtn.textContent = anchor.textContent.trim();

  if (anchor.target === '_blank') {
    bdBtn.setAttribute('target', '_blank');
    bdBtn.setAttribute('rel', 'noopener noreferrer');
  }

  return bdBtn;
};

const buildFeaturesTab = (row, shouldReverse) => {
  const cells = Array.from(row.children);
  if (cells.length < 2) return null;

  // auto-detect media cell; fall back to second cell
  const mediaIndex = isMediaCell(cells[0]) ? 0 : 1;
  const contentIndex = mediaIndex === 0 ? 1 : 0;

  const mediaCell = cells[mediaIndex];
  const contentCell = cells[contentIndex];

  // reverse attr: media on left (slot layout is left=content, right=image by default)
  const applyReverse = shouldReverse !== null
    ? shouldReverse
    : mediaIndex === 0;

  const bdFT = document.createElement('bd-features-tab');
  if (applyReverse) bdFT.setAttribute('reverse', '');

  const headingEl = contentCell.querySelector(headingSelector);
  if (headingEl) bdFT.appendChild(buildTitle(headingEl));

  bdFT.append(...buildContent(contentCell, headingEl));

  const cta = buildActions(contentCell);
  if (cta) bdFT.appendChild(cta);

  const mediaSlot = buildMediaSlot(mediaCell);
  if (mediaSlot) bdFT.appendChild(mediaSlot);

  return bdFT;
};

const buildMediaFeature = (block) => {
  const appearance = block.closest('.section')?.dataset.appearance;
  const isAlternating = block.classList.contains('alternating');
  const forceReverse = block.classList.contains('reverse') ? true : null;

  const rows = Array.from(block.children);
  const fragment = document.createDocumentFragment();

  rows.forEach((row, idx) => {
    let shouldReverse = forceReverse;
    if (isAlternating) shouldReverse = idx % 2 !== 0;

    const tab = buildFeaturesTab(row, shouldReverse);
    if (tab && appearance) tab.setAttribute('appearance', appearance);
    if (tab) fragment.appendChild(tab);
  });

  return fragment;
};

const slottedCopy = (tag, slot, source) => {
  const element = document.createElement(tag);
  element.slot = slot;
  element.innerHTML = source.innerHTML;
  return element;
};

const copyLinkEmphasis = (button, anchor, paragraph) => {
  let ancestor = anchor.parentElement;
  let strong = anchor.classList.contains('primary');
  while (ancestor && ancestor !== paragraph) {
    if (['B', 'STRONG', 'I', 'EM'].includes(ancestor.tagName)) {
      const wrapper = document.createElement(ancestor.tagName.toLowerCase());
      wrapper.append(...button.childNodes);
      button.replaceChildren(wrapper);
      if (['B', 'STRONG'].includes(ancestor.tagName)) strong = true;
    }
    ancestor = ancestor.parentElement;
  }
  return strong;
};

const buildCtaBanner = async (block) => {
  const metadata = block.closest('.section')?.dataset;
  const banner = document.createElement('bd-cta-banner');
  ['appearance', 'width'].forEach((attribute) => {
    if (metadata?.[attribute]) banner.setAttribute(attribute, metadata[attribute]);
  });

  const iconSpan = block.querySelector('span.icon');
  if (iconSpan) {
    const mediaSource = document.createElement('div');
    mediaSource.append(iconSpan.cloneNode(true));
    await decorateIcons(mediaSource);
    const icon = slotIcon(mediaSource.firstElementChild, { color: 'inherit' });
    if (!icon) {
      // eslint-disable-next-line no-console
      console.warn('spotlight-section (cta-banner): icon failed to load, keeping the authored content');
      return null;
    }
    icon.slot = 'media';
    banner.append(icon);
  } else {
    const picture = block.querySelector('picture');
    if (picture) {
      const media = picture.cloneNode(true);
      media.slot = 'media';
      banner.append(media);
    }
  }

  const heading = block.querySelector(headingSelector);
  if (heading) banner.append(buildTitle(heading));

  [...block.querySelectorAll('p')].forEach((paragraph) => {
    if (paragraph.querySelector('span.icon, picture') || !paragraph.textContent.trim()) return;

    const anchor = paragraph.querySelector('a[href]');
    if (anchor && paragraph.textContent.trim() === anchor.textContent.trim()) {
      const button = slottedCopy('bd-button', 'actions', anchor);
      button.strong = copyLinkEmphasis(button, anchor, paragraph);
      if (button.strong) button.fontWeight = 'bold';
      button.setAttribute('href', anchor.getAttribute('href'));
      const secondary = anchor.classList.contains('secondary') || !!paragraph.querySelector('em, i');
      button.setAttribute('appearance', secondary ? 'secondary' : 'accent');
      button.setAttribute('surface', ['brand', 'brand-deep'].includes(metadata?.appearance) ? 'brand' : 'light');
      if (anchor.hasAttribute('target')) button.setAttribute('target', anchor.getAttribute('target'));
      if (anchor.hasAttribute('rel')) button.setAttribute('rel', anchor.getAttribute('rel'));
      if (anchor.target === '_blank') {
        button.setAttribute('rel', `${anchor.getAttribute('rel') || ''} noopener noreferrer`.trim());
      }
      banner.append(button);
    } else {
      banner.append(slottedCopy('bd-p', 'description', paragraph));
    }
  });

  return banner;
};

const builders = {
  default: buildSpotlight,
  spotlight: buildSpotlight,
  'icon-corners': buildIconCorners,
  'media-feature': buildMediaFeature,
  'cta-banner': buildCtaBanner,
};

export default async function decorate(block) {
  const section = block.closest('.section');
  // Section Metadata's Style is converted to section classes by decorateSections.
  const styles = Object.keys(builders).filter((style) => section?.classList.contains(style));
  if (styles.length > 1) {
    // eslint-disable-next-line no-console
    console.warn('spotlight-section: conflicting styles, keeping the authored content', styles);
    return;
  }

  wrapSectionInDsSection(block);
  const style = styles[0] || 'default';
  const content = await builders[style](block);
  if (!content) return;

  try {
    await load(content);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`spotlight-section (${style}): DSN import failed, keeping the authored content`, err);
    return;
  }
  block.replaceChildren(content);
}
