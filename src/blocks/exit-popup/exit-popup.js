import { Store } from '@repobit/dex-store';
import { target } from '../../scripts/target.js';
import page from '../../scripts/page.js';
import user from '../../scripts/user.js';
import { getBuyLinkRef } from '../../scripts/utils/utils.js';

/**
 * The popup sells its own offer: the `exitPopupPid-mbox` promotion, or else the section's
 * `custompid`, is used as is, even when the page has a campaign of its own. So it gets a
 * store of its own rather than the page store in scripts/store.js, whose campaign prefers
 * the page's Target and URL promotions.
 */
async function getOfferOption({
  alias, devices, years, campaign,
}) {
  const configMbox = await target.configMbox;
  const pageLocale = page.locale.includes('global') ? 'en-us' : page.locale;
  const store = new Store({
    campaign: async () => campaign,
    locale: configMbox?.useGeoIpPricing ? (await user.locale)?.toLowerCase() : pageLocale,
    provider: { name: 'vlaicu' },
    transformers: {
      buyLink: async ({ buyLink, product }) => {
        const buyLinkURL = new URL(buyLink);
        buyLinkURL.searchParams.set('REF', getBuyLinkRef(product));
        return target.appendVisitorIDsTo(buyLinkURL.href);
      },
    },
  });

  const product = await store.getProduct({ id: alias });
  if (!product) return undefined;

  // yearly options are counted in months; a monthly product's only option is 1 month
  return (await product.getOption({ devices, subscription: years * 12 }))
    ?? product.getOption({ devices, subscription: years });
}

export default async function decorate(block) {
  const parentSelector = block.closest('.section');
  const { product, custompid } = parentSelector.dataset;

  if (product) {
    const [alias, devices, years] = product.split(',').map((value) => value.trim());
    const exitPopupPromotion = (await target.getOffers({ mboxNames: 'exitPopupPid-mbox' }))?.promotion;
    const option = await getOfferOption({
      alias,
      devices: Number(devices),
      years: Number(years),
      campaign: exitPopupPromotion || custompid,
    });

    if (option) {
      const percentPrice = option.getDiscount({ percentage: true, symbol: false });

      // discount in the title
      const tileDiscountEl = block.querySelector('h5');
      if (tileDiscountEl) tileDiscountEl.innerHTML = tileDiscountEl.innerHTML.replace(/50\s?%/, `${percentPrice}%`);

      // buy button
      const buyBtnEl = block.querySelector('p.button-container a');
      if (buyBtnEl) {
        buyBtnEl.textContent = buyBtnEl.textContent.replace(/50\s?%/, `${percentPrice}%`);
        buyBtnEl.setAttribute('href', option.getBuyLink());
        buyBtnEl.setAttribute('data-product', alias);
        buyBtnEl.setAttribute('data-buy-price', option.getDiscountedPrice({ currency: false }));
        buyBtnEl.setAttribute('data-old-price', option.getPrice({ currency: false }));
        buyBtnEl.setAttribute('data-currency', option.getProduct().getCurrency());
        buyBtnEl.setAttribute('data-variation', `${devices}u-${years}y`);
        buyBtnEl.setAttribute('title', buyBtnEl.textContent);
      }
    }
  }

  // exit element: x
  const exitEl = document.createElement('span');
  exitEl.id = 'exit-action';
  exitEl.innerHTML = '<img src="/_src/icons/close_x.JPG" alt="Bitdefender">';
  block.appendChild(exitEl);

  // popup configuration:
  const POPUP_DISPLAY_LIMIT = 2;
  const POPUP_TIMEOUT_DAYS = 30;
  let popupDisplayCount = parseInt(localStorage.getItem('popupDisplayCount') || 0, 10);
  const lastPopupDate = parseInt(localStorage.getItem('lastPopupDate') || 0, 10);

  // if 30 days have passed
  function hasThirtyDaysPassed(lastDisplayDate) {
    const thirtyDaysInMs = POPUP_TIMEOUT_DAYS * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return now - lastDisplayDate > thirtyDaysInMs;
  }

  // reset count if 30 days have passed
  if (lastPopupDate && hasThirtyDaysPassed(lastPopupDate)) {
    localStorage.removeItem('popupDisplayCount');
    localStorage.removeItem('lastPopupDate');
    popupDisplayCount = 0; // Reset count for the session
  }

  // event: mouseout -> display the popup
  document.addEventListener('mouseout', (event) => {
    if (popupDisplayCount < POPUP_DISPLAY_LIMIT && event.clientY < 0 && parentSelector) {
      parentSelector.style.display = 'block';
      document.dispatchEvent(new Event('exit_popup_display'));
      window.exit_popup_display = true;

      // add to the count
      popupDisplayCount += 1;
      localStorage.setItem('popupDisplayCount', popupDisplayCount.toString());

      // last display time
      localStorage.setItem('lastPopupDate', Date.now().toString());
    }
  });

  // Close the popup: x-icon + background
  const closePopup = () => {
    const popup = document.querySelector('main .exit-popup-container');
    if (popup) popup.style.display = 'none';
  };

  if (exitEl) exitEl.addEventListener('click', closePopup);
  parentSelector.addEventListener('click', closePopup);
}
