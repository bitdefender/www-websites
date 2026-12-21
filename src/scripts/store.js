import { Store } from '@repobit/dex-store';
import { target } from './target.js';
import page from './page.js';
import {
  getUrlPromotion, getMetadata, getCampaignBasedOnLocale, getBuyLinkRef,
} from './utils/utils.js';
import getTrialLinkMap, { getCoupons } from './trialLinkMap.js';

const trialLinkData = await getTrialLinkMap();

const { map: trialLinkMap, usedComFallback } = trialLinkData;

const coupons = usedComFallback
  ? await getCoupons()
  : [];

const couponsMap = new Map(
  (coupons?.bundleIds || []).map((item) => [item.bundleId, item.variations]),
);

export default new Store({
  campaign: async ({ campaign }) => (await target.configMbox)?.promotion || getUrlPromotion() || campaign || getMetadata('pid') || getCampaignBasedOnLocale(),
  locale: page.locale.includes('global') ? 'en-us' : page.locale,
  provider: { name: 'vlaicu' },
  trialLinks: trialLinkMap,
  transformers: {
    buyLink: async (param) => {
      const products = (await target.configMbox)?.products;
      const { buyLink, product, option } = param;
      const monthsToYears = option.subscription / (option.subscription === 1 ? 1 : 12);
      const targetOverride = products?.[product.alias]?.[`${option.devices}-${monthsToYears}`];

      const buyLinkURL = new URL(targetOverride?.buyLink || buyLink);
      buyLinkURL.searchParams.set('REF', getBuyLinkRef(product));

      // An override may set buyLink alone, without extraParameters.
      targetOverride?.extraParameters?.forEach(({ key, value }) => {
        buyLinkURL.searchParams.set(key, value);
      });

      // the store rebuilds this link on every option change, so the visitor IDs
      // have to be part of the link itself rather than applied to the rendered DOM
      return target.appendVisitorIDsTo(buyLinkURL.href);
    },
    trialLink: async (param) => {
      const {
        buyLink, option, trialLink, product,
      } = param;

      if (!trialLink) {
        return undefined;
      }

      const optionBuyLink = new URL(buyLink);

      const pageCoupon = page.getParamValue('coupon') || getMetadata('coupon');

      const productVariations = usedComFallback
        ? couponsMap.get(product.id)
        : undefined;

      const couponVariation = productVariations?.find((item) => (
        item.slots === option.devices && item.months === option.subscription
      ));

      const apiCoupon = couponVariation?.coupon;

      const coupon = apiCoupon || pageCoupon || option.coupon;

      const matchBuyLinkURL = new URL(trialLink);

      optionBuyLink.searchParams.forEach((value, key) => {
        if (['LANG', 'CURRENCY', 'DCURRENCY', 'COUPON'].includes(key)) {
          matchBuyLinkURL.searchParams.set(key, value);
        }
      });

      if (!optionBuyLink.searchParams.has('LANG')) {
        const locale = optionBuyLink.searchParams.get('locale');
        const language = locale
          ? locale.split('_')[0]
          : page.locale.split('-')[0];

        matchBuyLinkURL.searchParams.set('LANG', language);
      }

      if (usedComFallback) {
        ['CURRENCY', 'DCURRENCY'].forEach((key) => {
          if (!optionBuyLink.searchParams.has(key)) {
            matchBuyLinkURL.searchParams.set(key, 'EUR');
          }
        });
      }

      matchBuyLinkURL.searchParams.set('SRC', window.location.origin + window.location.pathname);
      if (coupon) matchBuyLinkURL.searchParams.set('COUPON', coupon);

      return target.appendVisitorIDsTo(matchBuyLinkURL.href);
    },
  },
});
