import { debounce, UserAgent } from '@repobit/dex-utils';
import { ButtonClickEvent, AdobeDataLayerService } from '@repobit/dex-data-layer';
import page from '../page.js';
import { Constants } from '../libs/constants.js';

const TRACKED_PRODUCTS = [];
const TRACKED_PRODUCTS_COMPARISON = [];

export const GLOBAL_V2_LOCALES = ['en-bz', 'en-lv'];
export const IANA_BY_REGION_MAP = new Map([
  [3, { locale: 'en-GB', label: 'united kingdom' }],
  [4, { locale: 'au-AU', label: 'australia' }],
  [5, { locale: 'de-DE', label: 'germany' }],
  [6, { locale: 'ro-RO', label: 'romania' }],
  [7, { locale: 'es-ES', label: 'spain' }],
  [8, { locale: 'en-US', label: 'com' }],
  [9, { locale: 'it-IT', label: 'italy' }],
  [10, { locale: 'en-CA', label: 'canada' }],
  [12, { locale: 'pt-PT', label: 'portugal' }],
  [13, { locale: 'br-BR', label: 'brazil' }],
  [14, { locale: 'fr-FR', label: 'france' }],
  [15, { locale: 'en-GB', label: 'united kingdom' }],
  [16, { locale: 'en-US', label: 'rest of the world EU countries' }],
  [17, { locale: 'de-CH', label: 'germany-switzerland' }],
  [19, { locale: 'en-ZA', label: 'en south africa' }],
  [22, { locale: 'nl-NL', label: 'netherlands' }],
  [24, { locale: 'en-VN', label: 'en vietnam' }],
  [20, { locale: 'en-MX', label: 'en es mexico' }],
  [21, { locale: 'en-CO', label: 'en es columbia' }],
  [25, { locale: 'en-SG', label: 'en singapore' }],
  [26, { locale: 'en-SE', label: 'en sweden' }],
  [27, { locale: 'en-DK', label: 'en denmark' }],
  [28, { locale: 'en-HU', label: 'en hungary' }],
  [29, { locale: 'en-BG', label: 'en bulgaria' }],
  [30, { locale: 'en-HR', label: 'en croatia' }],
  [31, { locale: 'en-NO', label: 'en norway' }],
  [32, { locale: 'en-MD', label: 'en moldova' }],
  [33, { locale: 'en-RS', label: 'en serbia' }],
  [34, { locale: 'en-RU', label: 'en russia' }],
  [35, { locale: 'en-EG', label: 'en egypt' }],
  [36, { locale: 'en-SA', label: 'en saudi arabia' }],
  [37, { locale: 'fr-DZ', label: 'en Algeria' }],
  [38, { locale: 'en-AE', label: 'en united arab emirates' }],
  [39, { locale: 'en-PS', label: 'en palestinia' }],
  [40, { locale: 'en-CN', label: 'en china' }],
  [41, { locale: 'en-HK', label: 'en hong kong' }],
  [42, { locale: 'en-CK', label: 'Cook Islands' }],
  [43, { locale: 'en-KE', label: 'en kenya' }],
  [44, { locale: 'en-NG', label: 'en nigeria' }],
  [45, { locale: 'fr-TN', label: 'en Tunisia' }],
  [46, { locale: 'en-PL', label: 'en poland' }],
  [47, { locale: 'en-CZ', label: 'en Czech' }],
  [48, { locale: 'es-VE', label: 'en Venezuela' }],
  [49, { locale: 'en-TR', label: 'en turkey' }],
  [50, { locale: 'en-ID', label: 'en Indonesia' }],
  [51, { locale: 'en-PH', label: 'en Philippines' }],
  [52, { locale: 'en-TW', label: 'en taiwan' }],
  [53, { locale: 'en-UA', label: 'en Ukraine' }],
  [54, { locale: 'es-CL', label: 'en Chile' }],
  [55, { locale: 'en-MY', label: 'en Malaysia' }],
  [56, { locale: 'es-AR', label: 'en Argentina' }],
  [57, { locale: 'es-PE', label: 'en Peru' }],
  [59, { locale: 'hr-HR', label: 'Croatia' }],
  [60, { locale: 'ma-MA', label: 'Morocco' }],
  [61, { locale: 'pk-PK', label: 'Pakistan' }],
  [62, { locale: 'bo-BO', label: 'Bolivia' }],
  [63, { locale: 'do-DO', label: 'Dominican Republic' }],
  [64, { locale: 'kw-KW', label: 'Kuwait' }],
  [65, { locale: 'jo-JO', label: 'Jordan' }],
  [66, { locale: 'th-TH', label: 'Thailand' }],
  [67, { locale: 'en-BD', label: 'en Bangladesh' }],
  [68, { locale: 'en-LK', label: 'en Sri Lanka' }],
  [69, { locale: 'en-PY', label: 'en Paraguay' }],
  [70, { locale: 'en-UY', label: 'en Uruguay' }],
  [72, { locale: 'en-JP', label: 'en Japan' }],
]);

const PRICE_LOCALE_MAP = new Map([
  ['en-us', { force_country: 'en', country_code: 'us' }],
  ['en-bg', { force_country: 'bg', country_code: 'bg' }],
  ['en-ca', { force_country: 'ca', country_code: 'ca' }],
  ['en-cl', { force_country: 'cl', country_code: 'cl' }],
  ['en-dk', { force_country: 'dk', country_code: 'dk' }],
  ['en-hu', { force_country: 'hu', country_code: 'hu' }],
  ['en-id', { force_country: 'id', country_code: 'id' }],
  ['en-il', { force_country: 'il', country_code: 'il' }],
  ['en-in', { force_country: 'in', country_code: 'in' }],
  ['en-kr', { force_country: 'kr', country_code: 'kr' }],
  ['en-my', { force_country: 'my', country_code: 'my' }],
  ['en-no', { force_country: 'no', country_code: 'no' }],
  ['en-ph', { force_country: 'ph', country_code: 'ph' }],
  ['en-pl', { force_country: 'pl', country_code: 'pl' }],
  ['en-sa', { force_country: 'sa', country_code: 'sa' }],
  ['en-th', { force_country: 'th', country_code: 'th' }],
  ['en-za', { force_country: 'za', country_code: 'za' }],
  ['en-ae', { force_country: 'ae', country_code: 'ae' }],
  ['en-sg', { force_country: 'sg', country_code: 'sg' }],
  ['en-sd', { force_country: 'sd', country_code: 'sd' }],
  ['en-mt', { force_country: 'mt', country_code: 'mt' }],
  ['en-lv', { force_country: 'lv', country_code: 'lv' }],
  ['en-jm', { force_country: 'jm', country_code: 'jm' }],
  ['en-bz', { force_country: 'bz', country_code: 'bz' }],
  ['en-gb', { force_country: 'uk', country_code: 'gb' }],
  ['en-au', { force_country: 'au', country_code: 'au' }],
  ['en-nz', { force_country: 'nz', country_code: 'nz' }],
  ['en-cz', { force_country: 'cz', country_code: 'cz' }],
  ['en-global', { force_country: 'en', country_code: null }],
  ['es-cl', { force_country: 'cl', country_code: 'cl' }],
  ['es-co', { force_country: 'co', country_code: 'co' }],
  ['es-mx', { force_country: 'mx', country_code: 'mx' }],
  ['es-pe', { force_country: 'pe', country_code: 'pe' }],
  ['es-bz', { force_country: 'bz', country_code: 'bz' }],
  ['es-es', { force_country: 'es', country_code: 'es' }],
  ['es-global', { force_country: 'en', country_code: null }],
  ['ro-ro', { force_country: 'ro', country_code: 'ro' }],
  ['it-it', { force_country: 'it', country_code: 'it' }],
  ['fr-fr', { force_country: 'fr', country_code: 'fr' }],
  ['fr-be', { force_country: null, country_code: null, isZuora: true }],
  ['nl-be', { force_country: null, country_code: null, isZuora: true }],
  ['nl-nl', { force_country: null, country_code: null, isZuora: true }],
  ['de-de', { force_country: 'de', country_code: 'de' }],
  ['de-at', { force_country: 'de', country_code: 'at' }],
  ['de-ch', { force_country: 'ch', country_code: 'ch' }],
  ['sv-se', { force_country: 'se', country_code: 'se' }],
  ['pt-br', { force_country: 'br', country_code: 'br' }],
  ['pt-pt', { force_country: 'pt', country_code: 'pt' }],
  ['zh-hk', { force_country: 'en', country_code: 'hk' }],
  ['zh-tw', { force_country: 'en', country_code: 'tw' }],
]);

/**
 * @returns {boolean} check if you are on exactly the consumer page (e.g /en-us/consumer/)
 */
export function checkIfNotProductPage() {
  return Constants.NONE_PRODUCT_PAGES.includes(page.name);
}

/* eslint-disable max-len */
export function addScript(src, data = {}, loadStrategy = undefined, onLoadCallback = undefined, onErrorCallback = undefined, type = undefined) {
  const s = document.createElement('script');

  s.setAttribute('src', src);

  if (loadStrategy) {
    s.setAttribute(loadStrategy, true);
  }

  if (type) {
    s.setAttribute('type', type);
  }

  if (typeof data === 'object' && data !== null) {
    // eslint-disable-next-line no-restricted-syntax
    for (const key in data) {
      // eslint-disable-next-line no-prototype-builtins
      if (data.hasOwnProperty(key)) {
        s.dataset[key] = data[key];
      }
    }
  }

  if (onLoadCallback) {
    s.onload = onLoadCallback;
  }

  if (onErrorCallback) {
    s.onerror = onErrorCallback;
  }

  document.body.appendChild(s);
}

// eslint-disable-next-line import/prefer-default-export
export function createTag(tag, attributes, html) {
  const el = document.createElement(tag);
  if (html) {
    if (html instanceof HTMLElement
      || html instanceof SVGElement
      || html instanceof DocumentFragment) {
      el.append(html);
    } else if (Array.isArray(html)) {
      el.append(...html);
    } else {
      el.insertAdjacentHTML('beforeend', html);
    }
  }
  if (attributes) {
    Object.entries(attributes).forEach(([key, val]) => {
      el.setAttribute(key, val);
    });
  }
  return el;
}

function isZuora() {
  const url = new URL(window.location.href);
  return url.pathname.includes('/nl-nl/') || url.pathname.includes('/nl-be/');
}

export function getMetadata(name) {
  const attr = name && name.includes(':') ? 'property' : 'name';
  const meta = [...document.head.querySelectorAll(`meta[${attr}="${name}"]`)].map((m) => m.content).join(', ');
  return meta || '';
}

export function getProductLinkCountryPrefix() {
  const { pathname } = window.location;

  if (pathname.includes('/en-au/')) {
    return 'https://www.bitdefender.com.au/site/Store/ajax';
  }

  if (pathname.includes('/en-gb/')) {
    return 'https://www.bitdefender.com.uk/site/Store/ajax';
  }

  if (pathname.includes('/ro-ro/')) {
    return 'https://www.bitdefender.ro/site/Store/ajax';
  }

  if (pathname.includes('/it-it/')) {
    return 'https://www.bitdefender.it/site/Store/ajax';
  }

  if (pathname.includes('/fr-fr/')) {
    return 'https://www.bitdefender.fr/site/Store/ajax';
  }

  if (pathname.includes('/fr-be/')) {
    return 'https://www.bitdefender.be/site/Store/ajax';
  }

  if (pathname.includes('/nl-be/')) {
    return 'https://www.bitdefender.be/site/Store/ajax';
  }

  if (pathname.includes('/nl-nl/')) {
    return 'https://www.bitdefender.nl/site/Store/ajax';
  }

  if (pathname.includes('/de-de/')) {
    return 'https://www.bitdefender.de/site/Store/ajax';
  }

  if (pathname.includes('/de-ch/')) {
    return 'https://www.bitdefender.de/site/Store/ajax';
  }

  if (pathname.includes('/sv-se/')) {
    return 'https://www.bitdefender.se/site/Store/ajax';
  }

  if (pathname.includes('/pt-br/')) {
    return 'https://www.bitdefender.com.br/site/Store/ajax';
  }

  if (pathname.includes('/pt-pt/')) {
    return 'https://www.bitdefender.pt/site/Store/ajax';
  }

  if (pathname.includes('/es-es/')) {
    return 'https://www.bitdefender.es/site/Store/ajax';
  }

  return 'https://www.bitdefender.com/site/Store/ajax';
}

export function getBuyLinkCountryPrefix() {
  return 'https://www.bitdefender.com/site/Store/buy';
}

export function getPriceLocalMapByLocale() {
  const locale = window.location.pathname.split('/')[1];
  return PRICE_LOCALE_MAP.get(locale) || PRICE_LOCALE_MAP.get('en-us');
}

// eslint-disable-next-line max-len
export function generateProductBuyLink(product, productCode, month = null, years = null, pid = null) {
  if (isZuora()) {
    return product.buy_link;
  }

  const m = product.variation?.dimension_value || month;
  const y = product.variation?.years || years;
  const url = new URL(window.location.href);
  let buyLinkPid = '';

  if (pid) {
    buyLinkPid = `pid.${pid}`;
  } else if (url.searchParams.get('pid')) {
    buyLinkPid = `pid.${url.searchParams.get('pid')}`;
  } else if (getMetadata('pid')) {
    buyLinkPid = `pid.${getMetadata('pid')}`;
  }

  if (GLOBAL_V2_LOCALES.includes(page.locale)) {
    buyLinkPid = 'pid.global_v2';
  }

  const forceCountry = getPriceLocalMapByLocale().force_country;
  return `${getBuyLinkCountryPrefix()}/${productCode}/${m}/${y}/${buyLinkPid}?force_country=${forceCountry}`;
}

export function setDataOnBuyLinks(element, dataInfo) {
  const { productId, variation } = dataInfo;
  if (productId) element.dataset.product = productId.trim();

  // element.dataset.buyPrice = variation.discounted_price || variation.price || 0;
  if (variation.price) element.dataset.buyPrice = variation.price.trim();
  if (variation.oldPrice) element.dataset.oldPrice = variation.oldPrice.trim();
  if (variation.currency_label) element.dataset.currency = variation.currency_label.trim();
  if (variation.region_id) element.dataset.region = variation.region_id.trim();
  if (variation.variation_name) element.dataset.variation = variation.variation_name.trim();
}

export function formatPrice(price, currency) {
  if (!price) {
    return null;
  }
  // const loc = region ? IANA_BY_REGION_MAP.get(Number(region))?.locale || 'en-US' : locale;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);
}

const nanoBlocks = new Map();

// locale-router puts the price a nanoblock shows in place of its placeholder, for clients that
// don't run JS, and keeps the placeholder in this attribute (its src/priceSsr.ts)
const EDGE_NANOBLOCK_ATTRIBUTE = 'data-edge-nanoblock';

/**
 * The nodes that can hold a nanoblock placeholder, in document order: text nodes, and the
 * elements locale-router rendered a placeholder into.
 */
function findNanoBlockNodes(parent) {
  let all = [];
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (node.nodeType === Node.TEXT_NODE || node.hasAttribute?.(EDGE_NANOBLOCK_ATTRIBUTE)) all.push(node);
    else all = all.concat(findNanoBlockNodes(node));
  }
  return all;
}

function getPlaceholderText(node) {
  return node.nodeType === Node.TEXT_NODE ? node.textContent : node.getAttribute(EDGE_NANOBLOCK_ATTRIBUTE);
}

/**
 * The text of an element as authored: the placeholder locale-router rendered into it,
 * if it did, otherwise its text.
 * @param {Element} element
 * @returns {string}
 */
export function getNanoBlockText(element) {
  return element.querySelector(`[${EDGE_NANOBLOCK_ATTRIBUTE}]`)?.getAttribute(EDGE_NANOBLOCK_ATTRIBUTE)
    ?? element.textContent;
}

/**
 * Create a nano block
 * The renderer should return a valid HTMLElement. This parameter is mandatory.
 * @param name The name of the block
 * @param renderer The renderer function
 */
export function createNanoBlock(name, renderer) {
  nanoBlocks.set(name.toLowerCase(), renderer);
}

/**
 * Parse nano block parameters, support string and array.
 * parseString("aa, bb, cc") -> [ 'aa', 'bb', 'cc' ]
 * parseString("aa, [x, y, z], cc") -> [ 'aa', [ 'x', 'y', 'z' ], 'cc' ]
 * @param params string representing nanoblock parameters
 * @returns an array representation of the parameters
 */
function parseParams(params) {
  const segments = params.split(',').map((segment) => segment.trim());
  const result = [];

  let tempArray = [];
  let isInArray = false;

  segments.forEach((segment) => {
    if (isInArray) {
      if (segment.endsWith(']')) {
        tempArray.push(segment.slice(0, -1).trim());
        result.push(tempArray);
        tempArray = [];
        isInArray = false;
      } else {
        tempArray.push(segment.trim());
      }
    } else if (segment.startsWith('[')) {
      if (segment.endsWith(']')) {
        result.push(segment.slice(1, -1).trim());
      } else {
        tempArray.push(segment.slice(1).trim());
        isInArray = true;
      }
    } else {
      result.push(segment);
    }
  });

  return result;
}

// this was added as a translation support ( adding new breaklines in content was needed )
// as a part of a new line metadata
// values could be something like "value, value2, ,,new text on new line"
function replaceDoubleCommas(str) {
  // Convert the string to an array for easy manipulation
  const arr = str.split('');

  // Loop through the array from the end to the beginning
  for (let i = arr.length - 1; i > 0; i -= 1) {
    // Check if there are two consecutive commas
    if (arr[i] === ',' && arr[i - 1] === ',') {
      // Replace the two consecutive commas with a single comma
      arr.splice(i, 1);
    }
  }

  // Convert the array back to a string
  return arr.join('');
}

/**
 * Splits a list-valued section metadata value ("ts_i/5/1, ps_i/5/1") into trimmed, non-empty
 * items. Authors type lists with and without spaces, rendering v2 drops empty parts and
 * normalizeServerSectionMetadata puts a space after each comma, so the raw parts can start
 * with a space or be empty; ids such as " ps_i" then match nothing.
 * @param {string} [value]
 * @param {string} [separator]
 * @returns {string[]}
 */
export function splitMetadataList(value, separator = ',') {
  return String(value ?? '')
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getDatasetFromSection(block) {
  const parentSelector = block.closest('.section');
  return parentSelector.dataset;
}

/**
 * Renders nano blocks
 * @param parent The parent element
 */
export async function renderNanoBlocks(
  parent = document.body,
  mv = undefined,
  index = undefined,
  block = undefined,
) {
  const regex = /{([^}]+)}/g;
  findNanoBlockNodes(parent).forEach((node) => {
    const text = getPlaceholderText(node).trim();
    const matches = text.match(regex);
    if (matches) {
      matches.forEach((match) => {
        const [name] = parseParams(match.slice(1, -1));
        const datasetValue = getDatasetFromSection(parent);

        const datasetEntryValue = (index !== undefined ? datasetValue[`${name.toLowerCase()}${index + 1}`] : datasetValue[name.toLowerCase()]) || '';
        const formattedDatasetEntryValue = replaceDoubleCommas(datasetEntryValue);

        const newMatch = [match, formattedDatasetEntryValue.split(',')].join(',').replace(/[{}]/g, '');

        const [newName, ...params] = parseParams(newMatch);
        const renderer = nanoBlocks.get(newName.toLowerCase());
        if (renderer) {
          // eslint-disable-next-line max-len
          const element = mv ? renderer(mv, ...params, block, index, parent) : renderer(...params, block, index, parent);
          element.classList.add('nanoblock');
          const oldElement = node.parentNode;
          oldElement.parentNode.replaceChild(element, oldElement);
        }
      });
    }
  });
}

/**
 * Results returned from {@link fetchIndex} come from a derived Excel sheet that is constructed
 * with the FILTER function. This FILTER function has the unwanted side effect of returning '0' in
 * cells that are empty in the original sheet.
 *
 * This function replaces those '0' values with empty cells again.
 *
 * @see fetchIndex
 * @param {Object} data - the data returned from the fetchIndex function.
 */
export function fixExcelFilterZeroes(data) {
  data.forEach((line) => {
    Object.keys(line).forEach((k) => {
      line[k] = line[k] === '0' ? '' : line[k];
    });
  });
}

export async function fetchIndex(indexFile, sheet, pageSize = 500) {
  const idxKey = indexFile.concat(sheet || '');

  const handleIndex = async (offset) => {
    const sheetParam = sheet ? `&sheet=${sheet}` : '';

    const resp = await fetch(`/${window.location.pathname.split('/')[1]}/${indexFile}.json?limit=${pageSize}&offset=${offset}${sheetParam}`);
    const json = await resp.json();

    const newIndex = {
      complete: (json.limit + json.offset) === json.total,
      offset: json.offset + pageSize,
      promise: null,
      data: [...window.index[idxKey].data, ...json.data],
    };

    return newIndex;
  };

  window.index = window.index || {};
  window.index[idxKey] = window.index[idxKey] || {
    data: [],
    offset: 0,
    complete: false,
    promise: null,
  };

  if (window.index[idxKey].complete) {
    return window.index[idxKey];
  }

  if (window.index[idxKey].promise) {
    return window.index[idxKey].promise;
  }

  window.index[idxKey].promise = handleIndex(window.index[idxKey].offset);
  const newIndex = await (window.index[idxKey].promise);
  window.index[idxKey] = newIndex;

  return newIndex;
}

export const GLOBAL_EVENTS = {
  ADOBE_MC_LOADED: 'adobe_mc::loaded',
  PAGE_LOADED: 'page::loaded',
};

const ICONS_CACHE = {};
export async function decorateIcons(element) {
  // Prepare the inline sprite
  let svgSprite = document.getElementById('franklin-svg-sprite');
  if (!svgSprite) {
    const div = document.createElement('div');
    div.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" id="franklin-svg-sprite" style="display: none"></svg>';
    svgSprite = div.firstElementChild;
    document.body.append(div.firstElementChild);
  }

  // Download all new icons
  const icons = [...element.querySelectorAll('span.icon')];
  await Promise.all(icons.map(async (span) => {
    const iconName = Array.from(span.classList).find((c) => c.startsWith('icon-')).substring(5);
    if (!ICONS_CACHE[iconName]) {
      ICONS_CACHE[iconName] = true;
      try {
        let dynamicIconsSharepointPath = '/common/icons/';
        if (window.location.hostname.includes('www-landing-pages') || window.location.hostname.includes('bitdefender.com/pages')) {
          dynamicIconsSharepointPath = '/icons/';
        }
        const response = await fetch(`${dynamicIconsSharepointPath}${iconName}.svg`);
        if (!response.ok) {
          ICONS_CACHE[iconName] = false;
          return;
        }
        // Styled icons don't play nice with the sprite approach because of shadow dom isolation
        const svg = await response.text();
        if (svg.match(/(<style | class=)/)) {
          ICONS_CACHE[iconName] = { styled: true, html: svg };
        } else {
          ICONS_CACHE[iconName] = {
            html: svg
              .replace('<svg', `<symbol id="icons-sprite-${iconName}"`)
              .replace(/ width=".*?"/, '')
              .replace(/ height=".*?"/, '')
              .replace('</svg>', '</symbol>'),
          };
        }
      } catch (error) {
        ICONS_CACHE[iconName] = false;
        // eslint-disable-next-line no-console
        console.error(error);
      }
    }
  }));

  const symbols = Object
    .keys(ICONS_CACHE).filter((k) => !svgSprite.querySelector(`#icons-sprite-${k}`))
    .map((k) => ICONS_CACHE[k])
    .filter((v) => !v.styled)
    .map((v) => v.html)
    .join('\n');
  svgSprite.innerHTML += symbols;

  icons.forEach((span) => {
    const iconName = Array.from(span.classList).find((c) => c.startsWith('icon-')).substring(5);
    const parent = span.firstElementChild?.tagName === 'A' ? span.firstElementChild : span;
    // Styled icons need to be inlined as-is, while unstyled ones can leverage the sprite
    if (ICONS_CACHE[iconName].styled) {
      parent.innerHTML = ICONS_CACHE[iconName].html;
    } else {
      parent.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><use href="#icons-sprite-${iconName}"/></svg>`;
    }
  });
}

// General function to match the height of elements based on a selector
export async function matchHeights(targetNode, selector) {
  const resetHeights = () => {
    const elements = targetNode.querySelectorAll(selector);
    elements.forEach((element) => {
      element.style.minHeight = '';
    });
  };

  const adjustHeights = () => {
    if (window.innerWidth >= 768) {
      resetHeights();
      const elements = targetNode.querySelectorAll(selector);
      const elementsHeight = Array.from(elements).map((element) => element.offsetHeight);
      const maxHeight = Math.max(...elementsHeight);

      elements.forEach((element) => {
        element.style.minHeight = `${maxHeight}px`;
      });
    } else {
      resetHeights();
    }
  };

  const matchHeightsCallback = (mutationsList) => {
    Array.from(mutationsList).forEach((mutation) => {
      if (mutation.type === 'childList') {
        adjustHeights();
      }
    });
  };

  const observer = new MutationObserver(matchHeightsCallback);
  const resizeObserver = new ResizeObserver(debounce((entries) => {
    // eslint-disable-next-line no-unused-vars
    entries.forEach((entry) => {
      adjustHeights();
    });
  }), 100);

  if (targetNode) {
    observer.observe(targetNode, { childList: true, subtree: true });
  }

  window.addEventListener('resize', () => {
    adjustHeights();
  });

  const elements = targetNode.querySelectorAll(selector);
  elements.forEach((element) => {
    resizeObserver.observe(element);
  });

  adjustHeights();
}

/**
 * Adjusts the font size of matching elements until a target element reaches a
 * target height. The adjustment is bounded so localized copy cannot become
 * unreadably small.
 * @param {string} elementsSelector CSS selector for elements to adjust
 * @param {HTMLElement} targetElement Element whose height should be matched
 * @param {number} targetHeight Target height in pixels
 * @param {number} [maxSize=100] Maximum font size in pixels
 * @param {number} [minSize=10] Minimum font size in pixels
 * @param {number} [step=1] Font size adjustment step in pixels
 * @param {number} [interval=50] Adjustment interval in milliseconds
 * @param {HTMLElement|Document} [rootElement=document] Query root
 */
// eslint-disable-next-line max-len
export function adjustFontSizeUntilTargetHeight(elementsSelector, targetElement, targetHeight, maxSize = 100, minSize = 10, step = 1, interval = 50, rootElement = document) {
  const DEBOUNCE_DELAY_MS = 100;
  const elements = rootElement.querySelectorAll(elementsSelector);

  if (!elements.length || !targetElement || !targetElement.offsetHeight) {
    return;
  }

  let previousHeight = targetElement.offsetHeight;
  let previousDirection = 0;
  let active = true;
  let timer;
  let observer;

  function stop() {
    active = false;
    window.clearTimeout(timer);
    observer?.disconnect();
  }

  function adjustSize() {
    if (!active) {
      return;
    }

    const currentHeight = targetElement.offsetHeight;
    if (Math.abs(currentHeight - targetHeight) <= 2) {
      stop();
      return;
    }

    const direction = currentHeight > targetHeight ? -1 : 1;
    if (previousDirection && direction !== previousDirection) {
      if (Math.abs(previousHeight - targetHeight) < Math.abs(currentHeight - targetHeight)) {
        elements.forEach((element) => {
          const currentSize = parseFloat(window.getComputedStyle(element).fontSize);
          element.style.fontSize = `${currentSize - (direction * step)}px`;
        });
      }
      stop();
      return;
    }

    let fontChanged = false;

    elements.forEach((element) => {
      const currentSize = parseFloat(window.getComputedStyle(element).fontSize);
      const nextSize = Math.min(maxSize, Math.max(minSize, currentSize + (direction * step)));

      if (nextSize !== currentSize) {
        element.style.fontSize = `${nextSize}px`;
        fontChanged = true;
      }
    });

    if (fontChanged) {
      timer = window.setTimeout(adjustSize, interval);
    } else {
      stop();
    }

    previousDirection = direction;
  }

  observer = new MutationObserver(
    debounce(() => {
      if (!active) {
        return;
      }
      const newHeight = targetElement.offsetHeight;
      if (newHeight !== previousHeight) {
        previousHeight = newHeight;
        adjustSize();
      }
    }, DEBOUNCE_DELAY_MS),
  );

  observer.observe(targetElement, { attributes: true, childList: true, subtree: true });
  adjustSize();
}

function isSafariMobile() {
  return (UserAgent.os === 'ios' || UserAgent.os === 'Mac/iOS') && UserAgent.isSafari;
}

/*
 general function to embed youtube videos based on the structure needed for the iframe API
*/
export function embedYoutube(url, autoplay) {
  const usp = new URLSearchParams(url.search);
  const muteParam = autoplay && isSafariMobile() ? '&mute=1&muted=1' : '';
  const suffix = autoplay ? `&cc_load_policy=1&autoplay=1&playsinline=1${muteParam}` : '';
  const startTime = usp.get('t') ? `&start=${encodeURIComponent(usp.get('t'))}` : '';
  let vid = usp.get('v') ? encodeURIComponent(usp.get('v')) : url.pathname.split('/').pop();

  if (url.origin.includes('youtu.be')) {
    [, vid] = url.pathname.split('/');
  }

  const iframeId = `youtube-player-${Math.random().toString(36).substr(2, 9)}`;
  const origin = encodeURIComponent(window.location.origin);

  return `
    <iframe id="${iframeId}"
      src="https://www.youtube.com/embed/${vid}?rel=0&enablejsapi=1&origin=${origin}${suffix}${startTime}"
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope; picture-in-picture"
      allowfullscreen
      scrolling="no"
      title="Content from Youtube"
      loading="lazy"></iframe>
  `;
}

export function getPidFromUrl() {
  const url = new URL(window.location.href);
  return url.searchParams.get('pid') || getMetadata('pid');
}

export function trackProduct(product, location = '') {
  // eslint-disable-next-line max-len
  if (!product && product.length === 0) return;
  if (location && location === 'comparison') {
    // eslint-disable-next-line max-len
    const isDuplicate = TRACKED_PRODUCTS_COMPARISON.find((p) => p.platformProductId === product.platformProductId && p.variantId === product.variantId);
    if (!isDuplicate) TRACKED_PRODUCTS_COMPARISON.push(product);
  } else {
    // eslint-disable-next-line max-len
    const isDuplicate = TRACKED_PRODUCTS.find((p) => p.platformProductId === product.platformProductId && p.variantId === product.variantId);
    if (!isDuplicate) TRACKED_PRODUCTS.push(product);
  }
}

export function pushTrialDownloadToDataLayer() {
  const trialPaths = [
    'fragments/thank-you-for-downloading',
    'fragments/get-bitdefender',
    'fragments/trial',
  ];

  const getTrialID = (currentPage, button) => {
    if (['thank-you', 'free-antivirus'].includes(currentPage)) {
      return '8430';
    }

    const buttonProductId = button?.getAttribute('product-id');
    if (buttonProductId) return buttonProductId;

    const closestStoreElementWithId = button?.closest('.section')?.querySelector('[data-store-id]') || button?.closest('.section');
    const { storeId } = closestStoreElementWithId.dataset;
    if (storeId) {
      return storeId;
    }

    // eslint-disable-next-line max-len
    return getMetadata('breadcrumb-title') || getMetadata('og:title');
  };

  const currentPage = page.name;
  const downloadType = currentPage === 'thank-you' ? 'product' : 'trial';

  const pushTrialData = (button = null) => {
    AdobeDataLayerService.push(new ButtonClickEvent(
      `${downloadType} downloaded`,
      { productId: getTrialID(currentPage, button) },
    ));
  };

  const sections = document.querySelectorAll('a.button.modal');
  if (sections.length) {
    sections.forEach((button) => {
      const href = button.getAttribute('location');
      if (!href) return;
      if (trialPaths.some((trialPath) => href.includes(trialPath))
        && !button.hasAttribute('data-layer-ignore')) {
        button.addEventListener('click', () => { pushTrialData(button); });
      }
    });
  } else if (currentPage === 'thank-you') {
    pushTrialData();
  }
}

export function setUrlParams(urlIn, paramsIn = []) {
  const isRelativeLink = /^(?!\/\/|[a-z]+:)/i;

  if (!Array.isArray(paramsIn)) {
    // eslint-disable-next-line no-console
    console.error(`paramsIn must be an Array but you provided an ${typeof paramsIn}`);
    return urlIn;
  }

  const url = isRelativeLink.test(urlIn) ? new URL(urlIn, window.location.origin) : new URL(urlIn);

  // eslint-disable-next-line no-restricted-syntax
  for (const param of paramsIn) {
    if (!param) {
      // eslint-disable-next-line no-continue
      continue;
    }
    const [key, value] = param.split('=');

    if (value === '') {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value || '');
    }
  }

  return url.href;
}

export function getDomain() {
  return window.location.pathname.split('/').filter((item) => item)[0];
}

/**
 * Maps a site locale (first path segment) to the locale folder of the AEM
 * experience fragments on bitdefender.com: en-us -> en, xx-global -> xx,
 * xx-yy -> xx_yy. Anything that isn't shaped like a locale (/drafts/, the
 * site root, etc.) falls back to en, since language_master has no folder for it.
 * @param {string} [domain] site locale, defaults to getDomain()
 * @returns {string} AEM fragment locale
 */
export function getAemFragmentLocale(domain = getDomain()) {
  const locale = domain?.toLowerCase();
  if (!locale || !/^[a-z]{2}-([a-z]{2}|global)$/.test(locale) || locale === 'en-us') {
    return 'en';
  }

  const [language, region] = locale.split('-');
  return region === 'global' ? language : `${language}_${region}`;
}

/**
 * Prefixes the root-relative image URLs (src, srcset, data-cmp-src) of an AEM
 * fragment with the public origin, so they load from bitdefender.com instead of
 * the current host (aem.page, localhost). No-op where the origin is the site itself.
 * @param {ParentNode} root fragment content
 * @param {string} [origin] defaults to Constants.PUBLIC_URL_ORIGIN
 */
export function makeImagePathsAbsolute(root, origin = Constants.PUBLIC_URL_ORIGIN) {
  if (!origin) return;

  const rootRelative = /(^|,)(\s*)(\/(?!\/)[^\s,]*)/g;
  root.querySelectorAll('img, source, [data-cmp-src]').forEach((element) => {
    ['src', 'srcset', 'data-cmp-src'].forEach((attribute) => {
      const value = element.getAttribute(attribute);
      if (value) {
        element.setAttribute(attribute, value.replace(rootRelative, `$1$2${origin}$3`));
      }
    });
  });
}

export function isView(viewport) {
  const element = document.querySelectorAll(`[data-${viewport}-detector]`)[0];
  return !!(element && getComputedStyle(element).display !== 'none');
}

export function openUrlForOs(urlMacos, urlWindows, urlAndroid, urlIos, anchorSelector = null) {
  // Open the appropriate URL based on the OS
  let openUrl;
  switch (UserAgent.os) {
    case 'Mac/iOS':
      openUrl = urlMacos;
      break;
    case 'Windows':
      openUrl = urlWindows;
      break;
    case 'Linux':
    case 'android':
      openUrl = urlAndroid;
      break;
    case 'ios':
      openUrl = urlIos;
      break;
    default:
      openUrl = null; // Fallback or 'Unknown' case
  }

  if (openUrl) {
    if (anchorSelector) {
      anchorSelector.href = openUrl;
    } else {
      window.open(openUrl, '_self');
    }
  }
}

export function getBrowserName() {
  const { userAgent } = navigator;

  if (userAgent.includes('Firefox')) {
    return 'Firefox';
  } if (userAgent.includes('Edg')) {
    return 'Edge';
  } if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) {
    return 'Chrome';
  } if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    return 'Safari';
  }
  return 'Unknown';
}

/**
 * Returns the promotion/campaign found in the URL
 * @returns {string|null}
 */
export const getUrlPromotion = () => page.getParamValue('pid')
  || page.getParamValue('promotionId')
  || page.getParamValue('campaign')
  || null;

/**
 * Returns the promotion/campaign found in the Vlaicu file or 'global_v2' for specific locales
 * @returns {string|null}
 */
export const getCampaignBasedOnLocale = () => {
  if (GLOBAL_V2_LOCALES.find((domain) => page.locale === domain)) {
    return 'global_v2';
  }

  if (!Constants.ZUROA_LOCALES.includes(page.locale)) {
    return Constants.NO_PROMOTION;
  }

  return Constants.PRODUCT_ID_MAPPINGS?.campaign || Constants.NO_PROMOTION;
};

/**
 * Returns the REF of a buy link: WEBSITES_ and the campaign the API applied, or N/A when there
 * is none or the product was requested with 'ignore'
 * @param {{ campaign?: string, requestedCampaign?: string }} product a store transformer's product
 * @returns {string}
 */
export const getBuyLinkRef = ({ campaign, requestedCampaign }) => (
  campaign && requestedCampaign !== 'ignore' ? `WEBSITES_${campaign}` : 'N/A'
);

export function decorateBlockWithRegionId(element, id) {
  // we could consider to use `element.setAttribute('s-object-region', id);` in the future
  if (element) element.id = id;
}

export function decorateLinkWithLinkTrackingId(element, id) {
  if (element) element.setAttribute('s-object-id', id);
}

export const getPageExperimentKey = () => getMetadata(Constants.TARGET_EXPERIMENT_METADATA_KEY);

/**
 *
 * @returns {boolean} returns wether A/B tests should be disabled or not
 */
export const shouldABTestsBeDisabled = () => {
  /** This is a special case for when adobe.target is disabled using dotest query param */
  const windowSearchParams = new URLSearchParams(window.location.search);
  if (windowSearchParams.get(Constants.DISABLE_TARGET_PARAMS.key)
    === Constants.DISABLE_TARGET_PARAMS.value) {
    return true;
  }

  return false;
};

/**
 *
 * @returns {object} - get experiment information
 */
export const getExperimentDetails = () => {
  if (!window.hlx || !window.hlx.experiment) {
    return null;
  }

  const { id: experimentId, selectedVariant: experimentVariant } = window.hlx.experiment;
  return { experimentId, experimentVariant };
};

/**
 * get the name of the page as seen by analytics
 * @returns {string}
 */
export const generatePageLoadStartedName = () => {
  /**
   *
   * @param {string[]} tags
   * @returns {string[]} get all analytic tags
   */
  if (window.location.href.includes('oaiusercontent')) {
    return 'oai';
  }
  const getTags = (tags) => (tags ? tags.split(':').filter((tag) => !!tag).map((tag) => tag.trim()) : []);
  const { pathname } = window.location;

  const METADATA_ANALYTICS_TAGS = 'analytics-tags';
  const tags = getTags(getMetadata(METADATA_ANALYTICS_TAGS));
  const { locale } = page;
  // currenty, the language is the default first tag and section parameter, with webview, we want
  // something else to be the first tag and section
  const pageSectionDataLocale = getMetadata('locale') || page.locale;

  let tagName;
  if (tags.length) {
    tagName = [pageSectionDataLocale, ...tags].filter(Boolean).join(':'); // e.g. au:consumer:product:internet security
  } else {
    const allSegments = pathname.split('/').filter((segment) => segment !== '');
    const lastSegment = allSegments[allSegments.length - 1];
    // eslint-disable-next-line no-multi-assign
    const subSubSubSection = allSegments[allSegments.length - 1] = allSegments[allSegments.length - 1].replace(/-/g, ' ');
    const nameSection = lastSegment === 'subscriber-protection-platform' ? 'partners' : 'product';
    tagName = `${locale}:${nameSection}:${subSubSubSection}`;

    if (lastSegment === 'trusted' || lastSegment === 'scuderiaferrari') {
      tagName = `${locale}:${lastSegment}`;
    }

    if (lastSegment === 'consumer') {
      tagName = `${locale}:consumer:solutions`;
    }

    if (pathname.includes('spot-the-scam-quiz')) {
      tagName = `${locale}:consumer:quiz`;
      if (getMetadata('skip-start-page')) tagName = `${locale}:consumer:quiz:question-1`;
      if (!pathname.endsWith('/')) {
        tagName = `${locale}:consumer:quiz:results:${subSubSubSection}`;
      }
    }

    if (pathname.includes('scam-masters')) {
      tagName = `${locale}:consumer:quiz:scam-masters`;
    }

    if (pathname.includes('reverse-phone-lookup')) {
      tagName = `${locale}:consumer:product:${subSubSubSection}`;
      if (pathname.includes('/reverse-phone-lookup/')) {
        tagName = `${locale}:consumer:product:reverse phone lookup:${subSubSubSection}`;
      }
    }

    if (lastSegment === 'web-sage') {
      tagName = `${locale}:consumer:product:${subSubSubSection}`;
    }

    // the locale's homepage (/en-us/, /fr-fr/, ...) is the splitter, as on the old site
    if (lastSegment === locale) {
      tagName = `${locale}:splitter homepage`;
    }

    if (pathname.includes('bundle-solutions')) {
      tagName = `${locale}:oem:bundle solutions`;
    }

    if (window.errorCode === '404') {
      tagName = `${locale}:404`;
    }
  }

  return tagName;
};

/**
 *
 * @returns {string} get product findings for analytics
 */
export const getProductFinding = () => {
  const productFindingMetadata = getMetadata('product-finding');
  if (productFindingMetadata) {
    return productFindingMetadata;
  }

  const pageName = page.name.toLowerCase();
  const currentPath = window.location.pathname;

  let productFinding = '';
  switch (pageName) {
    case 'consumer':
      productFinding = 'solutions page';
      break;
    case 'thank-you':
      productFinding = 'thank you page';
      break;
    case 'toolbox page':
      productFinding = 'toolbox page';
      break;
    case 'downloads':
      productFinding = 'downloads page';
      break;
    case 'spot-the-scam-quiz':
      productFinding = 'consumer quiz';
      break;
    case 'scamio':
      break;
    default:
      if (currentPath.includes('/consumer/')) productFinding = 'product pages';
      break;
  }

  // case when the pages are link-checker/something
  if (currentPath.includes('/link-checker')) {
    productFinding = 'toolbox page';
  }

  // case when the pages are /spot-the-scam-quiz/something
  if (currentPath.includes('/spot-the-scam-quiz')) {
    productFinding = 'consumer quiz';
  }

  return productFinding;
};

export function generateLDJsonSchema() {
  const country = getMetadata('jsonld-areaserved')
    .split(';')
    .map((pair) => pair.split(':'))
    .findLast(([key]) => key === page.locale)?.[1] || null;

  const jsonldName = getMetadata('jsonld-name');

  if (!country || !jsonldName) {
    return;
  }

  const ldJson = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: jsonldName,
    url: `${window.location.origin}${window.location.pathname}`,
    inLanguage: page.locale,
    areaServed: {
      '@type': 'Country',
      name: country,
    },
    isPartOf: {
      '@type': 'WebSite',
      name: 'Bitdefender',
      url: `${window.location.origin}/${page.locale}/`,
    },
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(ldJson, null, 2); // Pretty print
  document.head.appendChild(script);
}

let isRendering = false;
let widgetExecuting = false;
export function renderTurnstile(containerId, { invisible = false } = {}) {
  if (isRendering) {
    return Promise.reject(new Error('Turnstile is already rendering.'));
  }

  isRendering = true;

  return new Promise((resolve, reject) => {
    function finish(error, result = null) {
      isRendering = false;
      widgetExecuting = false;
      if (error) reject(error);
      else resolve(result);
    }

    function renderWidget() {
      if (!window.turnstile) {
        return finish(new Error('Turnstile not loaded.'));
      }

      const container = document.getElementById(containerId);
      if (!container) {
        return finish(new Error(`Container "${containerId}" not found.`));
      }

      // Clear previous widget
      container.innerHTML = '';

      const widgetId = window.turnstile.render(container, {
        sitekey: '0x4AAAAAABkTzSd63P7J-Tl_',
        size: invisible ? 'compact' : 'normal',
        callback: (token) => {
          widgetExecuting = false;

          if (!invisible) window.latestVisibleToken = token;
          if (!token) return finish(new Error('Token missing.'));
          return finish(null, { widgetId, token });
        },
        'error-callback': () => {
          finish(new Error('Turnstile error during execution.'));
        },
        'expired-callback': () => {
          finish(new Error('Turnstile token expired.'));
        },
      });

      if (invisible) {
        if (!widgetExecuting) {
          widgetExecuting = true;

          try {
            window.turnstile.execute(widgetId);
          } catch (err) {
            window.turnstile.reset(widgetId);
            window.turnstile.execute(widgetId);
          }
        }
      } else {
        finish(null, { widgetId });
      }

      return undefined;
    }

    if (window.turnstile) {
      renderWidget();
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onloadTurnstileCallback';
      script.async = true;
      script.defer = true;
      window.onloadTurnstileCallback = renderWidget;
      document.head.appendChild(script);
    }
  });
}

export async function submitWithTurnstile({
  widgetId,
  data,
  fileName,
  successCallback = null,
  errorCallback = null,
}) {
  let ENDPOINT = 'https://stage.bitdefender.com/form';
  if (window.location.hostname.startsWith('www.')) {
    ENDPOINT = ENDPOINT.replace('stage.', 'www.');
  }

  try {
    if (!window.turnstile || typeof window.turnstile.getResponse !== 'function') {
      throw new Error('Turnstile is not loaded.');
    }

    const token = window.turnstile.getResponse(widgetId);
    if (!token || token.length < 10) {
      throw new Error('Turnstile token is missing or invalid. Please complete the challenge.');
    }

    const requestData = {
      file: `/sites/common/formdata/${fileName}.xlsx`,
      table: 'Table1',
      row: { ...data },
      token,
    };

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    if (typeof successCallback === 'function') successCallback();

    window.turnstile.reset(widgetId);
  } catch (err) {
    if (typeof errorCallback === 'function') errorCallback(err);
  }
}

export const createBdContext = (topologyBoundary) => {
  const bdContext = document.createElement('bd-context');
  bdContext.classList.add('store-context');
  if (topologyBoundary) {
    bdContext.setAttribute('topology-boundary', '');
  }

  return bdContext;
};

export const createBdProduct = (productId) => {
  const bdProductElement = document.createElement('bd-product');
  bdProductElement.classList.add('store-product');
  bdProductElement.setAttribute('product-id', productId);
  return bdProductElement;
};

export const createBdOption = ({ devices, subscription, storeEvent = '' }) => {
  const bdOptionElement = document.createElement('bd-option');
  bdOptionElement.classList.add('store-option');
  bdOptionElement.setAttribute('devices', devices);
  bdOptionElement.setAttribute('subscription', subscription);
  if (storeEvent) {
    bdOptionElement.setAttribute('data-layer-event', storeEvent);
  }
  return bdOptionElement;
};

/**
 * @param {HTMLElement} element
 * @param {object} storeProperties
 * @param {string} storeProperties.productId
 * @param {number} storeProperties.devices
 * @param {number} storeProperties.subscription
 * @param {boolean} storeProperties.ignoreEventsParent
 * @param {boolean} storeProperties.storeEvent
 * @summary
 * Modifies element into the following structure:
 * ```html
 * <bd-context>
 *   <bd-product>
 *     <bd-option>
 *       initial element's children
 *     </bd-option>
 *   </bd-product>
 * </bd-context>
 * ```
 */
export const wrapChildrenWithStoreContext = (element, {
  productId,
  devices,
  subscription,
  storeEvent = '',
  topologyBoundary = false,
}) => {
  if (!element || element.firstElementChild?.matches('.store-context')) {
    return;
  }

  const bdContext = createBdContext(topologyBoundary);
  const bdProduct = createBdProduct(productId);
  const bdOption = createBdOption({ devices, subscription, storeEvent });

  while (element.firstChild) {
    bdOption.appendChild(element.firstChild);
  }

  bdProduct.appendChild(bdOption);
  bdContext.appendChild(bdProduct);
  element.appendChild(bdContext);
};

/**
 * An authored icon (span.icon, which decorateIcons fills with the icon's
 * SVG) as the atom a design system component's icon slot takes: a bd-icon
 * with `slot="icon"`.
 *
 * The site's icons are drawn in currentColor, and bd-icon is the design
 * system's atom for such a drawing: it shows the drawing registered under its
 * `name`, in the ink of its CSS colour, at the height of `size`, a step of the
 * icon scale (--icon-*-size). So the SVG is registered with the design
 * system's registerIcon, under the icon's name with `site-` before it: the
 * first drawing under a name is the one kept, and the design system's own
 * glyphs (check, globe, plus…) stay theirs. bd-icon draws a drawing that
 * registers after it has rendered. A bd-img would show the file as an <img>,
 * which currentColor does not reach: complete-protection and online-privacy
 * would draw in black. An icon with its colours in its file keeps them.
 *
 * Its ink is the colour the page names for it, else the brand's text ink,
 * the colour the design system's own pages give a feature column's icon.
 * Its size is 2xl unless the caller passes a step: the step the design
 * system draws its own feature illustrations at (analysis, machine-learning).
 *
 * The caller awaits decorateIcons (lib-franklin) on its block first. The
 * page's icon pass is not awaited, and that call queues behind it, so every
 * span.icon in the block holds its SVG by the time this reads it.
 *
 * @param {HTMLElement} span the authored span.icon
 * @param {{ color?: string, size?: string }} [options] a CSS colour the page
 *   names for the icon; a step of the icon scale, xs to 3xl
 * @returns {HTMLElement|null} the bd-icon, or null when the icon's file did not load
 */
// slotIcon's one import of the icon registry, shared by every icon it slots
let iconRegistry;
export const slotIcon = (span, { color, size = '2xl' } = {}) => {
  const svg = span.querySelector('svg');
  const file = [...span.classList].find((name) => name.startsWith('icon-'))?.slice(5);
  // an icon whose file did not load holds the text "undefined" and no SVG
  if (!svg || !file) return null;

  const name = `site-${file}`;
  const icon = document.createElement('bd-icon');
  icon.slot = 'icon';
  icon.setAttribute('name', name);
  icon.setAttribute('size', size);
  icon.style.color = color || 'var(--color-text-brand)';

  const drawing = svg.outerHTML;
  // imported here, not at the top: utils.js is on every page
  iconRegistry ??= import('@repobit/dex-system-design/icons/registry');
  iconRegistry
    .then(({ registerIcon }) => registerIcon(name, drawing))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.warn(`slotIcon: the ${file} icon was not registered, its bd-icon draws a placeholder`, err);
    });
  return icon;
};

/**
 * The design system's own drawing for an icon a page names (`:phone:`), as a
 * bd-icon, or null when the design system draws no icon of that name.
 *
 * A name the design system draws is its drawing, in currentColor, whatever
 * the site's /common/icons holds under it: the Omni page's privacy rows and
 * cards name icons the design system draws (phone, chat, web, megaphone,
 * eye-slash, user-circle, user-edit). The caller falls back to the site's
 * file for any other name.
 *
 * @param {string} name the authored icon's name
 * @param {{ color?: string, size?: string }} [options] the icon's ink, else
 *   the brand's text ink; a step of the icon scale, else the drawing's own
 * @returns {Promise<HTMLElement|null>}
 */
// dsIcon's one import of the icon set, and the names it registers
let dsIconNames;
export const dsIcon = async (name, { color, size } = {}) => {
  if (!name) return null;
  // imported here, not at the top: utils.js is on every page
  dsIconNames ??= import('@repobit/dex-system-design/icons')
    .then(() => import('@repobit/dex-system-design/icons/registry'))
    .then(({ iconNames }) => new Set(iconNames()))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('dsIcon: the design system\'s icons did not load', err);
      return new Set();
    });
  if (!(await dsIconNames).has(name)) return null;
  const icon = document.createElement('bd-icon');
  icon.setAttribute('name', name);
  if (size) icon.setAttribute('size', size);
  icon.style.color = color || 'var(--color-text-brand)';
  return icon;
};

/**
 * The element that holds a section's wrappers: the bd-section a page laid
 * out on the design system's rhythm puts them in, or else the section itself.
 * @param {HTMLElement} section
 * @returns {HTMLElement}
 */
export const getSectionContent = (section) => section?.querySelector(':scope > bd-section') || section;

/**
 * Puts the block's section on the design system's vertical rhythm: every
 * design system block calls it first, so its section's wrappers go into one
 * bd-section, which pads the section (24 below md, 32 from md) and sets its
 * blocks twice that apart, and the section adds no padding of its own
 * (main .section:has(> bd-section) in styles.css). The Section Metadata
 * styles `no-padding-top` and `no-padding-bottom` turn that edge's inset off.
 * A second block in the same section finds the bd-section already there.
 * @param {HTMLElement} block
 * @returns {HTMLElement|null} the section's bd-section
 */
export const wrapSectionInDsSection = (block) => {
  const section = block.closest('.section');
  if (!section) return null;
  const existing = section.querySelector(':scope > bd-section');
  if (existing) return existing;

  const bdSection = document.createElement('bd-section');
  // authors write the edge as a Section Metadata style; bd-section takes it as an attribute
  ['top', 'bottom'].forEach((edge) => {
    if (section.classList.contains(`no-padding-${edge}`)) bdSection.setAttribute(`without-padding-${edge}`, '');
  });
  bdSection.append(...section.children);
  section.append(bdSection);

  // by tag, not the tree: what the section holds is its blocks', which load their own.
  // The loader is imported here, not at the top: utils.js is on every page.
  import('@repobit/dex-system-design/loader')
    .then(({ load }) => load(['bd-section']))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('bd-section: DSN import failed, the section keeps its authored spacing', err);
    });
  return bdSection;
};

/**
 * Names the ground a block paints its section with, full bleed: the brand
 * wash a tinted tab group's bd-section takes, the terms band. The section
 * carries it as data-ground, beside the section styles that paint a ground
 * of their own (.blue and the rest), so the site's spacing can tell where
 * the ground changes between two sections and pad twice the inset on both
 * sides there (styles.css, "Grounds").
 * @param {HTMLElement|null} section the block's section (main > .section)
 * @param {'tint'|'container'} ground
 */
export const setSectionGround = (section, ground) => {
  if (section) section.dataset.ground = ground;
};

const HEADER_LAYOUTS = ['stacked', 'split', 'centered'];

/**
 * A heading and the copy on either side of it: an eyebrow or a badge before,
 * a lead or a body after. Authors leave the heading out, so without one the
 * copy is read the way it would sit around a heading: a lone paragraph is
 * the copy that follows it, and of two or more the first is the one before.
 *
 * @param {HTMLElement|null} root where the heading is looked for
 * @param {HTMLElement[]} paragraphs the copy, in document order, without
 *   link-only or picture paragraphs, which no heading puts before or after
 * @returns {{ heading: HTMLElement|null, before: HTMLElement[], after: HTMLElement[] }}
 */
export const splitAroundHeading = (root, paragraphs) => {
  const heading = root?.querySelector('h1, h2, h3, h4, h5, h6') || null;
  if (!heading) {
    const before = paragraphs.length > 1 ? paragraphs.slice(0, 1) : [];
    return { heading, before, after: paragraphs.slice(before.length) };
  }
  const before = paragraphs.filter(
    // eslint-disable-next-line no-bitwise
    (p) => heading.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_PRECEDING,
  );
  return { heading, before, after: paragraphs.filter((p) => !before.includes(p)) };
};

/* The lead's copy for bd-section-header's description slot, a bd-p as the
   header asks: the header sizes it through bd-p's hooks (body-regular,
   body-large from lg). Its links as the header asks too: bd-link inline
   underline, since colour alone fails WCAG 1.4.1. */
const toDescription = (p) => {
  const lead = document.createElement('bd-p');
  lead.slot = 'description';
  lead.append(...p.childNodes);
  lead.querySelectorAll('a').forEach((a) => {
    const link = document.createElement('bd-link');
    link.setAttribute('href', a.getAttribute('href') || '');
    link.setAttribute('inline', '');
    link.setAttribute('underline', '');
    link.append(...a.childNodes);
    a.replaceWith(link);
  });
  return lead;
};

/** An authored bold-italic run: <em><strong>…</strong></em>, or the two the other way round. */
const isHighlightRun = (node) => {
  if (!['EM', 'STRONG'].includes(node?.nodeName)) return false;
  const inner = [...node.childNodes].filter((n) => n.nodeType !== Node.TEXT_NODE || n.textContent.trim());
  return inner.length === 1 && inner[0].nodeName === (node.nodeName === 'EM' ? 'STRONG' : 'EM');
};

/**
 * A heading's words for a bd-h: its text and the line breaks the author put
 * between them, each bold-italic run (the AI pages' highlight) a
 * bd-highlight appearance="ink", the words set in the brand's ink.
 * @param {HTMLElement} heading
 * @returns {Node[]}
 */
export const headingWords = (heading) => [...heading.childNodes].map((node) => {
  if (node.nodeName === 'BR') return document.createElement('br');
  if (isHighlightRun(node)) {
    const highlight = document.createElement('bd-highlight');
    highlight.setAttribute('appearance', 'ink');
    highlight.textContent = node.textContent;
    return highlight;
  }
  return document.createTextNode(node.textContent);
});

/**
 * A paragraph's bold-italic runs as bd-highlight appearance="ink", in place:
 * the AI pages' highlight, in a lead or a statement.
 * @param {HTMLElement} root
 */
export const highlightRuns = (root) => {
  root.querySelectorAll('em, strong').forEach((node) => {
    // a run already replaced (the inner half of one) is no longer in the root
    if (!root.contains(node) || !isHighlightRun(node)) return;
    const highlight = document.createElement('bd-highlight');
    highlight.setAttribute('appearance', 'ink');
    highlight.textContent = node.textContent;
    node.replaceWith(highlight);
  });
};

/**
 * Section Metadata `Style: statement`: a section that says one thing, in
 * large type -- the Omni page's "Each protection sees its piece and stops it.
 * An attack that moves between them belongs to none of them." Its copy
 * paragraphs become bd-p, sized as the section titles are (styles.css), on
 * the design system's rhythm one inset under the section above (it closes
 * that section's thought), each bold-italic run the highlight in the brand's
 * ink.
 * @param {HTMLElement} main
 */
export const decorateStatementSections = (main) => {
  main.querySelectorAll('.section.statement').forEach((section) => {
    const paragraphs = [...section.querySelectorAll(':scope > .default-content-wrapper > p')]
      .filter((p) => !p.matches('.button-container') && p.textContent.trim());
    if (!paragraphs.length) return;
    paragraphs.forEach((p) => {
      const statement = document.createElement('bd-p');
      statement.className = 'statement-copy';
      statement.setAttribute('appearance', 'large');
      statement.append(...p.childNodes);
      highlightRuns(statement);
      p.replaceWith(statement);
    });
    const first = section.querySelector('bd-p.statement-copy');
    // it closes the thought of the section above: one inset under it, not two
    wrapSectionInDsSection(first)?.setAttribute('without-padding-top', '');
    import('@repobit/dex-system-design/loader')
      .then(({ load }) => load(section))
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.warn('statement: DSN import failed, the statement keeps its authored type', err);
      });
  });
};

/** Section Metadata `Header Width: full`: the section's centred header drops its measure. */
export const hasFullWidthHeader = (section) => (section?.dataset.headerWidth || '').trim().toLowerCase() === 'full';

/**
 * Turns the default content that opens a block's section (an eyebrow p, an
 * h1-h3 and a lead p) into a bd-section-header, in place, so the wrapper keeps
 * its margins. A bold-italic run in the heading or the lead is the highlight,
 * set in the brand's ink (bd-highlight appearance="ink"); a split header's
 * lead is every copy paragraph straight after the heading. Button links stay under it. One header per section: the first
 * block to call this claims it. Layout comes from the section's Section
 * Metadata: a `section-header-<layout>` Style (Section-header-split) or a
 * `Header` key. A `Header Width: full` key lets a centred header take the
 * column instead of its narrower measure (bd-section-header `full-width`),
 * for a title whose authored line break does not fit that measure.
 *
 * Until sections are re-authored, a `section-header` block table in the same
 * section is read too, its variant class giving the layout.
 *
 * @param {HTMLElement} block
 * @param {{ layout?: string, defaultLayout?: string }} [options] `layout` wins
 * over the section's; `defaultLayout` is the block's own, used when the section
 * names none
 * @returns {Promise<HTMLElement|null>} the header, or null when there is none
 */
export const liftSectionHeader = async (block, { layout, defaultLayout } = {}) => {
  const section = block.closest('.section');
  if (!section || section.dataset.headerLifted !== undefined) return null;

  const content = getSectionContent(section);
  const legacy = content.querySelector(':scope > .section-header-wrapper > .section-header');
  const wrapper = content.querySelector(':scope > .default-content-wrapper');
  const source = wrapper?.querySelector('h1, h2, h3') || !legacy?.querySelector('h1, h2, h3') ? wrapper : legacy;
  const heading = source?.querySelector('h1, h2, h3');
  const isCopy = (el) => el?.matches('p:not(.button-container)') && el.textContent.trim() && !el.querySelector('picture');

  let eyebrow = null;
  let lead = null;
  if (heading) {
    eyebrow = isCopy(heading.previousElementSibling) ? heading.previousElementSibling : null;
    lead = heading.nextElementSibling;
    while (lead && !isCopy(lead)) lead = lead.nextElementSibling;
  } else {
    // no heading: the copy above the block is still the section's eyebrow and lead
    const { before, after } = splitAroundHeading(null, [...(source?.children || [])].filter(isCopy));
    [eyebrow = null] = before;
    [lead = null] = after;
  }
  if (!heading && !eyebrow && !lead) return null;
  section.dataset.headerLifted = '';

  const styleLayout = HEADER_LAYOUTS.find((name) => section.classList.contains(`section-header-${name}`));
  const legacyLayout = legacy && HEADER_LAYOUTS.find((name) => legacy.classList.contains(name));
  const requested = (layout || styleLayout || section.dataset.header || legacyLayout || defaultLayout || '').trim().toLowerCase();

  // Beside a split header's title the lead column takes every copy paragraph
  // straight after the first; a stacked or centred header takes the first, and
  // the paragraphs after it stay the section's copy (stat-cards' start column).
  const leads = lead ? [lead] : [];
  if (requested === 'split') {
    for (let p = lead?.nextElementSibling; isCopy(p); p = p.nextElementSibling) leads.push(p);
  }

  const header = document.createElement('bd-section-header');
  if (heading) {
    // the page picks the level, the header draws it at the page-section size
    const title = document.createElement('bd-h');
    title.slot = 'title';
    title.setAttribute('as', heading.tagName.toLowerCase());
    // the words, the line breaks the author put between them, and the highlight
    title.append(...headingWords(heading));
    title.normalize();
    // page metadata `Header Weight`: the page's section titles at another
    // weight (the Omni page's regular); without it the header's bold
    const weight = getMetadata('header-weight').trim().toLowerCase();
    const step = weight === 'regular' ? 'normal' : weight;
    if (['light', 'normal', 'medium', 'semibold'].includes(step)) title.setAttribute('font-weight', step);
    header.append(title);
    // the heading's anchor still lands on the section
    if (heading.id) header.id = heading.id;
  }
  header.setAttribute('layout', HEADER_LAYOUTS.includes(requested) ? requested : 'stacked');
  if (hasFullWidthHeader(section)) header.setAttribute('full-width', '');
  if (eyebrow) {
    const text = document.createElement('span');
    text.slot = 'eyebrow';
    text.textContent = eyebrow.textContent.trim();
    header.append(text);
  }
  leads.forEach((p) => {
    highlightRuns(p);
    header.append(toDescription(p));
  });

  try {
    const { load } = await import('@repobit/dex-system-design/loader');
    await load(header);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('liftSectionHeader: DSN import failed, continuing with native rendering', err);
  }

  // the header takes the heading's place, or without one the first copy's
  (heading || eyebrow || lead).replaceWith(header);
  eyebrow?.remove();
  leads.forEach((p) => p.remove());

  if (source === legacy) {
    // move it out of the block table, which then has nothing left to show
    const legacyWrapper = legacy.parentElement;
    legacyWrapper.classList.replace('section-header-wrapper', 'default-content-wrapper');
    legacyWrapper.replaceChildren(header, ...legacy.querySelectorAll('.button-container'));
  }

  return header;
};

/**
 * The homepage's phone frames run a section's CTAs across the column; from md
 * (768, the design system's) they hug their label. bd-button stretches only
 * through its own full-width attribute, so this sets it below md and keeps it
 * in step when the viewport crosses md.
 *
 * @param {...HTMLElement} buttons bd-button elements
 */
export const fullWidthOnPhone = (...buttons) => {
  const tablet = window.matchMedia?.('(min-width: 768px)');
  const set = () => buttons.forEach((button) => button.toggleAttribute('full-width', !!tablet && !tablet.matches));
  set();
  tablet?.addEventListener('change', set);
};

/** The widths a re-rendered picture offers, each no wider than the upload. */
export const IMAGE_WIDTHS = [750, 1200, 1600, 2000, 2560];

/**
 * Copies an authored picture onto a DS bd-img as a srcset.
 *
 * A block that hands the authored <img> to a bd-img cannot read currentSrc,
 * because the image is lazy and has not loaded when the block decorates. So
 * it used to get the <img>'s own src: the 750px fallback, which a full-width
 * band then stretched to 1292px (more on a 2x screen). This builds the same
 * media-bus URLs at every width up to the uploaded one, and lets the browser
 * pick. The URLs leave out `optimize=medium`, the extra compression that
 * smears small text and bands dark gradients. An SVG or GIF keeps its src.
 *
 * @param {HTMLImageElement} img the authored image
 * @param {HTMLElement} media the bd-img to set src, srcset and sizes on
 */
export const setImageSources = (img, media) => {
  const src = img.getAttribute('src') || img.src;
  media.setAttribute('src', src);
  const url = new URL(src, window.location.href);
  if (!/\.(jpe?g|png|webp)$/i.test(url.pathname)) return;
  const base = `${url.origin}${url.pathname}`;
  const uploaded = Number(img.getAttribute('width')) || 0;
  const widths = IMAGE_WIDTHS.filter((width) => !uploaded || width < uploaded);
  if (uploaded) widths.push(uploaded);
  media.setAttribute('src', `${base}?width=${widths.at(-1)}&format=webply`);
  media.setAttribute('srcset', widths.map((width) => `${base}?width=${width}&format=webply ${width}w`).join(', '));
  // `auto` is the image's own laid-out width (it is lazy); a browser without it reads 100vw
  media.setAttribute('sizes', 'auto, 100vw');
};

export function onCookiesAccepted(callback) {
  if (window.adobeDataLayer.getState('ucCategory.functional')) callback();
  else {
    window.adobeDataLayer.addEventListener('consent_status', () => {
      if (window.adobeDataLayer.getState('ucCategory.functional')) callback();
    });
  }
}
