import page_default from "../../scripts/page.js";
import { getBuyLinkRef } from "../../scripts/utils/utils.js";
import user_default from "../../scripts/user.js";
import { target } from "../../scripts/target.js";
import { Store } from "../../vendor/repobit/dex-store.js";
// src/blocks/exit-popup/exit-popup.js
/**
* The popup sells its own offer: the `exitPopupPid-mbox` promotion, or else the section's
* `custompid`, is used as is, even when the page has a campaign of its own. So it gets a
* store of its own rather than the page store in scripts/store.js, whose campaign prefers
* the page's Target and URL promotions.
*/
async function getOfferOption({ alias, devices, years, campaign }) {
	const configMbox = await target.configMbox;
	const pageLocale = page_default.locale.includes("global") ? "en-us" : page_default.locale;
	const product = await new Store({
		campaign: async () => campaign,
		locale: configMbox?.useGeoIpPricing ? (await user_default.locale)?.toLowerCase() : pageLocale,
		provider: { name: "vlaicu" },
		transformers: { buyLink: async ({ buyLink, product }) => {
			const buyLinkURL = new URL(buyLink);
			buyLinkURL.searchParams.set("REF", getBuyLinkRef(product));
			return target.appendVisitorIDsTo(buyLinkURL.href);
		} }
	}).getProduct({ id: alias });
	if (!product) return void 0;
	return await product.getOption({
		devices,
		subscription: years * 12
	}) ?? product.getOption({
		devices,
		subscription: years
	});
}
async function decorate(block) {
	const parentSelector = block.closest(".section");
	const { product, custompid } = parentSelector.dataset;
	if (product) {
		const [alias, devices, years] = product.split(",").map((value) => value.trim());
		const exitPopupPromotion = (await target.getOffers({ mboxNames: "exitPopupPid-mbox" }))?.promotion;
		const option = await getOfferOption({
			alias,
			devices: Number(devices),
			years: Number(years),
			campaign: exitPopupPromotion || custompid
		});
		if (option) {
			const percentPrice = option.getDiscount({
				percentage: true,
				symbol: false
			});
			const tileDiscountEl = block.querySelector("h5");
			if (tileDiscountEl) tileDiscountEl.innerHTML = tileDiscountEl.innerHTML.replace(/50\s?%/, `${percentPrice}%`);
			const buyBtnEl = block.querySelector("p.button-container a");
			if (buyBtnEl) {
				buyBtnEl.textContent = buyBtnEl.textContent.replace(/50\s?%/, `${percentPrice}%`);
				buyBtnEl.setAttribute("href", option.getBuyLink());
				buyBtnEl.setAttribute("data-product", alias);
				buyBtnEl.setAttribute("data-buy-price", option.getDiscountedPrice({ currency: false }));
				buyBtnEl.setAttribute("data-old-price", option.getPrice({ currency: false }));
				buyBtnEl.setAttribute("data-currency", option.getProduct().getCurrency());
				buyBtnEl.setAttribute("data-variation", `${devices}u-${years}y`);
				buyBtnEl.setAttribute("title", buyBtnEl.textContent);
			}
		}
	}
	const exitEl = document.createElement("span");
	exitEl.id = "exit-action";
	exitEl.innerHTML = "<img src=\"/_src/icons/close_x.JPG\" alt=\"Bitdefender\">";
	block.appendChild(exitEl);
	const POPUP_DISPLAY_LIMIT = 2;
	let popupDisplayCount = parseInt(localStorage.getItem("popupDisplayCount") || 0, 10);
	const lastPopupDate = parseInt(localStorage.getItem("lastPopupDate") || 0, 10);
	function hasThirtyDaysPassed(lastDisplayDate) {
		return Date.now() - lastDisplayDate > 2592e6;
	}
	if (lastPopupDate && hasThirtyDaysPassed(lastPopupDate)) {
		localStorage.removeItem("popupDisplayCount");
		localStorage.removeItem("lastPopupDate");
		popupDisplayCount = 0;
	}
	document.addEventListener("mouseout", (event) => {
		if (popupDisplayCount < POPUP_DISPLAY_LIMIT && event.clientY < 0 && parentSelector) {
			parentSelector.style.display = "block";
			document.dispatchEvent(new Event("exit_popup_display"));
			window.exit_popup_display = true;
			popupDisplayCount += 1;
			localStorage.setItem("popupDisplayCount", popupDisplayCount.toString());
			localStorage.setItem("lastPopupDate", Date.now().toString());
		}
	});
	const closePopup = () => {
		const popup = document.querySelector("main .exit-popup-container");
		if (popup) popup.style.display = "none";
	};
	if (exitEl) exitEl.addEventListener("click", closePopup);
	parentSelector.addEventListener("click", closePopup);
}
export { decorate as default };
