import { Store } from "../vendor/repobit/dex-store.js";
import { target } from "./target.js";
import page_default from "./page.js";
import { getBuyLinkRef, getCampaignBasedOnLocale, getMetadata, getUrlPromotion } from "./utils/utils.js";
import getTrialLinkMap, { getCoupons } from "./trialLinkMap.js";
// src/scripts/store.js
var { map: trialLinkMap, usedComFallback } = await getTrialLinkMap();
var coupons = usedComFallback ? await getCoupons() : [];
var couponsMap = new Map((coupons?.bundleIds || []).map((item) => [item.bundleId, item.variations]));
var store_default = new Store({
	campaign: async ({ campaign }) => (await target.configMbox)?.promotion || getUrlPromotion() || campaign || getMetadata("pid") || getCampaignBasedOnLocale(),
	locale: page_default.locale.includes("global") ? "en-us" : page_default.locale,
	provider: { name: "vlaicu" },
	trialLinks: trialLinkMap,
	transformers: {
		buyLink: async (param) => {
			const products = (await target.configMbox)?.products;
			const { buyLink, product, option } = param;
			const monthsToYears = option.subscription / (option.subscription === 1 ? 1 : 12);
			const targetOverride = products?.[product.alias]?.[`${option.devices}-${monthsToYears}`];
			const buyLinkURL = new URL(targetOverride?.buyLink || buyLink);
			buyLinkURL.searchParams.set("REF", getBuyLinkRef(product));
			targetOverride?.extraParameters?.forEach(({ key, value }) => {
				buyLinkURL.searchParams.set(key, value);
			});
			return target.appendVisitorIDsTo(buyLinkURL.href);
		},
		trialLink: async (param) => {
			const { buyLink, option, trialLink, product } = param;
			if (!trialLink) return;
			const optionBuyLink = new URL(buyLink);
			const pageCoupon = page_default.getParamValue("coupon") || getMetadata("coupon");
			const coupon = ((usedComFallback ? couponsMap.get(product.id) : void 0)?.find((item) => item.slots === option.devices && item.months === option.subscription))?.coupon || pageCoupon || option.coupon;
			const matchBuyLinkURL = new URL(trialLink);
			optionBuyLink.searchParams.forEach((value, key) => {
				if ([
					"LANG",
					"CURRENCY",
					"DCURRENCY",
					"COUPON"
				].includes(key)) matchBuyLinkURL.searchParams.set(key, value);
			});
			if (!optionBuyLink.searchParams.has("LANG")) {
				const locale = optionBuyLink.searchParams.get("locale");
				const language = locale ? locale.split("_")[0] : page_default.locale.split("-")[0];
				matchBuyLinkURL.searchParams.set("LANG", language);
			}
			if (usedComFallback) ["CURRENCY", "DCURRENCY"].forEach((key) => {
				if (!optionBuyLink.searchParams.has(key)) matchBuyLinkURL.searchParams.set(key, "EUR");
			});
			matchBuyLinkURL.searchParams.set("SRC", window.location.origin + window.location.pathname);
			if (coupon) matchBuyLinkURL.searchParams.set("COUPON", coupon);
			return target.appendVisitorIDsTo(matchBuyLinkURL.href);
		}
	}
});
export { store_default as default };
