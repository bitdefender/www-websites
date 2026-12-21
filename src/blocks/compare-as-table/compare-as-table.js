/* eslint-disable prefer-const */
/* eslint-disable no-undef */
/* eslint-disable max-len */
import { matchHeights, wrapChildrenWithStoreContext } from '../../scripts/utils/utils.js';

function setDiscountedPriceAttribute(type, hideDecimals, prodName) {
  let priceAttribute = 'discounted||full';

  if (type === 'monthly') {
    priceAttribute = hideDecimals === 'true' ? 'discounted-monthly-no-decimal||full-monthly' : 'discounted-monthly||full-monthly';
    if (prodName.endsWith('m')) {
      priceAttribute = hideDecimals === 'true' ? 'discounted-no-decimal||full' : 'discounted||full';
    }
  }

  return priceAttribute;
}

async function updateProductPrice(prodName, saveText = null, buyLinkSelector = null, billed = null, type = null, hideDecimals = null, perPrice = '', key = null, trialDuration = '') {
  let priceElement = document.createElement('div');
  let newPrice = document.createElement('span');
  const customLink = buyLinkSelector.querySelector('a')?.getAttribute('href');
  let priceAttribute = setDiscountedPriceAttribute(type, hideDecimals, prodName);
  const savePriceEl = saveText ? saveText.replace('0%', '<span data-store-render data-store-discount="percentage"></span>') : '<span data-store-render data-store-discount="percentage"></span>';
  const billedText = billed?.innerHTML || '';
  newPrice.setAttribute('data-store-price', priceAttribute);
  newPrice.setAttribute('data-store-render', '');

  let oldPrice = 'data-store-price="full"';
  let billedPrice = 'data-store-price="discounted||full"';
  if (hideDecimals === 'true') {
    oldPrice = 'data-store-price="full-no-decimal"';
    billedPrice = 'data-store-price="discounted-no-decimal||full-no-decimal"';
  }

  priceElement.innerHTML = `
    <div class="hero-aem__price mt-3">
      <div class="oldprice-container" data-store-render data-store-hide="!it.option?.price?.discounted" data-store-hide-type="visibility">
        <span class="prod-oldprice" data-store-render ${oldPrice}></span>
      </div>
      <div class="newprice-container mt-2">
        <span class="prod-newprice"> ${newPrice.outerHTML}  ${perPrice && `<sup class="per-m">${perPrice.textContent.replace('0', '')}</sup>`}</span>
        <span class="prod-save green-pill" data-store-render data-store-hide="!it.option?.price?.discounted">${savePriceEl}</span>
      </div>
      
      ${billedText.includes('0') ? `<div class="billed"> ${billedText.replace('0', `<span class="newprice-2" data-store-render ${billedPrice}></span>`)}</div>` : ''}
      ${!billedText.includes('0') ? `<div class="billed">${billedText}</div>` : ''}

      <a ${customLink ? `href="${customLink}"` : 'href="#"'} href="#" data-store-render data-store-buy-link="${trialDuration}" class="button ${key === 0 ? 'primary' : ''} no-arrow">${buyLinkSelector?.innerText}</a>
    </div>`;
  return priceElement;
}

// v2: authors stack extra products as more tables in one cell; give each its own column
function splitStackedTables(block) {
  [...block.children].forEach((column) => {
    let anchor = column;
    [...column.querySelectorAll('table')].slice(1).forEach((table) => {
      const newColumn = document.createElement('div');
      const cell = document.createElement('div');
      cell.append(table);
      newColumn.append(cell);
      anchor.after(newColumn);
      anchor = newColumn;
    });
  });
}

// v2: below 968px the columns scroll horizontally; arrows step one column at a time
function addCarouselArrows(block) {
  const wrapper = block.parentElement;
  if (!wrapper || wrapper.querySelector('.compare-arrow')) return;

  const step = (direction) => {
    const column = block.firstElementChild;
    const gap = parseFloat(getComputedStyle(block).columnGap) || 0;
    block.scrollBy({ left: direction * ((column?.offsetWidth ?? 0) + gap), behavior: 'smooth' });
  };

  [['left', -1, 'Previous product'], ['right', 1, 'Next product']].forEach(([side, direction, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `compare-arrow ${side}`;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => step(direction));
    wrapper.append(button);
  });
}

export default async function decorate(block) {
  const section = block.closest('.section');
  const {
    products, savetext, activeColumn, trialDuration,
  } = section?.dataset ?? {};
  if (!products) return;

  const isV2 = section.classList.contains('compare-as-table-container-v2');
  if (isV2) {
    splitStackedTables(block);
    addCarouselArrows(block);
  }

  const tables = [...block.querySelectorAll('table')];
  const children = [...block.children];
  if (Number(activeColumn) >= 0) {
    children[activeColumn - 1]?.classList.add('active-column');
  }

  const productList = products.split(',');
  const trialDurations = trialDuration?.split(',')?.map((t) => t.trim()) || [];

  const tasks = tables.map(async (table, key) => {
    const rows = table.querySelectorAll('tr');

    // feature checks don't depend on the product, so a table without one still gets them
    const allfeats = rows[rows.length - 1];
    if (allfeats) {
      allfeats.innerHTML = allfeats.innerHTML
        .replace(/\[yes\]/g, '<span class="yes-check"></span>')
        .replace(/\[no\]/g, '<span class="no-check"></span>');
    }

    const billed = rows[2] ?? null;
    const priceRow = rows[3];
    if (!priceRow) return;

    const productStr = productList[key];
    if (!productStr) return;

    const parts = productStr.split('/');
    if (parts.length < 3) return;

    const [prodName, prodUsers, prodYears] = parts;
    const name = prodName.trim();

    if (name !== 'avfree') {
      wrapChildrenWithStoreContext(table, {
        productId: name,
        devices: prodUsers.trim(),
        subscription: prodYears.trim(),
        storeEvent: '',
      });
    }

    const tableBuyLink = table.querySelector('a[href*="#buylink"]');
    tableBuyLink?.setAttribute('data-store-buy-link', trialDurations[key] || '');
    tableBuyLink?.setAttribute('data-store-render', '');

    const priceBox = await updateProductPrice(name, savetext, priceRow, billed, null, null, '', key, trialDurations[key]);
    priceRow.innerHTML = priceBox?.innerHTML ?? priceRow.innerHTML;

    if (billed?.innerText) billed.innerText = '';
  });

  await Promise.all(tasks);

  // v2: only the active column gets the filled button; `primary` is the outlined style here
  if (isV2) {
    block.querySelectorAll('table a.button').forEach((button) => {
      button.classList.toggle('primary', !button.closest('.active-column'));
    });
  }

  // Do height matching once after all updates (much cheaper than doing it per-table)
  matchHeights(block, 'table tr:nth-of-type(1)');
  matchHeights(block, 'table tr:nth-of-type(2)');
  matchHeights(block, 'table tr:nth-of-type(3)');
  matchHeights(block, 'table tr:nth-of-type(4)');
  matchHeights(block, 'table tr:nth-of-type(5)');
}
