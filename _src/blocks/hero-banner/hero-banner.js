import page_default from "../../scripts/page.js";
import { createTag, fullWidthOnPhone, generatePageLoadStartedName, wrapChildrenWithStoreContext, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { openModal } from "../../scripts/scripts.js";
import { UserAgent } from "../../vendor/repobit/dex-utils.js";
import { AdobeDataLayerService, ButtonClickEvent } from "../../vendor/repobit/dex-data-layer.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/hero-banner/hero-banner.js
var DROPDOWN_MARKER = /^\{\s*dropdown\s*\}$/i;
var whenRendered = (atom) => customElements.whenDefined(atom.localName).then(() => atom.updateComplete);
function parseProducts(raw = "") {
	return raw.split(",").map((code) => code.trim()).filter(Boolean).map((code) => {
		const [productId, devices, subscription] = code.split("/").map((part) => part.trim());
		return {
			productId,
			devices,
			subscription
		};
	}).filter(({ productId, devices, subscription }) => productId && devices && subscription);
}
function parseProductNames(raw = "") {
	return raw.split(",").map((entry) => {
		const [name = "", details = ""] = entry.split("|").map((part) => part.trim());
		return {
			name,
			details
		};
	});
}
var isPicturesOnly = (el) => el.tagName === "P" && el.querySelector("picture") && !el.textContent.trim();
var isButtonLink = (a) => a.href !== a.textContent && !a.querySelector("img");
var isButtonsOnly = (el) => {
	const links = [...el.querySelectorAll("a")];
	if (el.tagName !== "P" || !links.length || !links.every(isButtonLink)) return false;
	return !links.reduce((text, a) => text.replace(a.textContent, ""), el.textContent).trim();
};
function toAtom(tagName, source, attributes = {}) {
	const atom = createTag(tagName, attributes);
	atom.append(...source.childNodes);
	if (source.id) atom.id = source.id;
	return atom;
}
function createCta({ text, href, primary, buyLink, trialDuration, keepModal = false }) {
	const cta = createTag("bd-button", {
		class: `hero-banner__cta hero-banner__cta--${primary ? "primary" : "secondary"}`,
		appearance: primary ? "accent" : "tertiary"
	});
	cta.textContent = text;
	fullWidthOnPhone(cta);
	if (buyLink) {
		cta.buyLink = true;
		cta.setAttribute("data-bd-watch-shadow", "");
		whenRendered(cta).then(() => {
			const anchor = cta.shadowRoot?.querySelector("a");
			if (anchor && trialDuration) anchor.dataset.storeBuyLink = trialDuration;
			if (cta.isConnected) cta.parentNode.insertBefore(cta, cta.nextSibling);
		});
	} else if (href?.includes("/fragments/")) cta.addEventListener("click", (e) => {
		e.preventDefault();
		openModal(href, keepModal);
	});
	else if (href) cta.href = href;
	return cta;
}
function buildCtas(settings) {
	const { buybuttontext = "Buy Now", secondbuttontext, secondbuttonlink, hardcodedLink, microsoftEdgeLink, trialDuration, hasProduct } = settings;
	const ctas = createTag("div", { class: "hero-banner__ctas" });
	let primaryHref = hardcodedLink;
	if (hardcodedLink && microsoftEdgeLink && UserAgent.browser === "edge") primaryHref = microsoftEdgeLink;
	if (primaryHref || hasProduct) ctas.append(createCta({
		text: buybuttontext,
		href: primaryHref,
		primary: true,
		buyLink: !primaryHref,
		trialDuration
	}));
	if (secondbuttontext && secondbuttonlink) ctas.append(createCta({
		text: secondbuttontext,
		href: secondbuttonlink
	}));
	return ctas;
}
function buildPriceBox(product, details, settings) {
	const box = createTag("div", { class: "hero-banner__offer await-loader" });
	if (details) box.append(createTag("bd-p", {
		class: "hero-banner__details",
		appearance: "small"
	}, details));
	box.insertAdjacentHTML("beforeend", `
    <div class="hero-banner__price">
      <div class="hero-banner__was" data-store-render data-store-hide="!it.option.price.discounted" data-store-hide-type="visibility">
        <bd-p class="hero-banner__full" appearance="regular" font-weight="medium" color="muted"><s data-store-render data-store-price="full"></s></bd-p>
        <bd-badge class="hero-banner__badge" variant="success" appearance="fill" size="lg"><span data-store-render data-store-discount="percentage"></span> ${settings.discounttext || "OFF"}</bd-badge>
      </div>
      <p class="hero-banner__final"><span data-store-render data-store-price="discounted||full"></span></p>
    </div>
  `);
	box.append(buildCtas({
		...settings,
		hasProduct: true
	}));
	wrapChildrenWithStoreContext(box, {
		productId: product.productId,
		devices: product.devices,
		subscription: product.subscription,
		storeEvent: "all"
	});
	return box;
}
function buildSelector(products, names, accessibleName, boxes) {
	const labels = [];
	products.forEach((product, index) => {
		const { name, details } = names[index] || {};
		let label = name || product.productId;
		if (labels.includes(label) && details) label = `${label} - ${details}`;
		if (labels.includes(label)) label = `${label} (${index + 1})`;
		labels.push(label);
	});
	const dropdown = createTag("bd-select", {
		class: "hero-banner__select",
		name: "hero-banner-product"
	});
	dropdown.append(...labels.map((label) => {
		const option = createTag("bd-select-option", { value: label });
		option.textContent = label;
		return option;
	}));
	[dropdown.value] = labels;
	dropdown.addEventListener("change", (e) => {
		const chosen = labels.indexOf(e.target.value);
		boxes.forEach((box, index) => {
			box.hidden = index !== chosen;
		});
	});
	if (accessibleName) dropdown.setAttribute("aria-label", accessibleName);
	const selector = createTag("div", { class: "hero-banner__selector" });
	selector.append(dropdown);
	return selector;
}
function readContent(cell) {
	const nodes = [...cell.children];
	const h1 = cell.querySelector("h1") || cell.querySelector(":scope > h2");
	const picture = cell.querySelector("picture");
	const h1Index = nodes.indexOf(h1);
	const before = h1Index > 0 ? nodes.slice(0, h1Index) : [];
	const productName = before.reverse().find((el) => /^H[2-6]$/.test(el.tagName)) || null;
	const badge = before.find((el) => el.tagName === "P" && el.textContent.trim() && !el.querySelector("picture") && !isButtonsOnly(el)) || null;
	const after = h1Index >= 0 ? nodes.slice(h1Index + 1) : nodes;
	const markerIndex = after.findIndex((el) => DROPDOWN_MARKER.test(el.textContent.trim()));
	const body = markerIndex >= 0 ? after.slice(0, markerIndex) : after;
	const tail = markerIndex >= 0 ? after.slice(markerIndex + 1) : [];
	const isHeroPicture = (el) => picture && el.contains(picture);
	const marks = [...body, ...tail].filter((el) => isPicturesOnly(el) && !isHeroPicture(el));
	const ctas = [...body, ...tail].filter(isButtonsOnly);
	const rest = (list) => list.filter((el) => !marks.includes(el) && !ctas.includes(el) && !isHeroPicture(el));
	return {
		h1,
		picture,
		productName,
		badge,
		description: rest(body),
		disclaimer: rest(tail),
		marks,
		ctas
	};
}
function buildMedia(picture, signature, isProductLook) {
	const media = createTag("div", { class: "hero-banner__media" });
	if (!picture) return media;
	const img = picture.querySelector("img");
	if (img) {
		img.loading = "eager";
		img.setAttribute("fetchpriority", "high");
	}
	media.append(picture);
	if (isProductLook && signature) media.append(createTag("div", {
		class: "hero-banner__scrim",
		"aria-hidden": "true"
	}), createTag("p", { class: "hero-banner__signature" }, signature));
	return media;
}
function authoredCta(link) {
	const href = link.getAttribute("href") || link.getAttribute("location");
	return createCta({
		text: link.textContent.trim(),
		href,
		primary: link.classList.contains("primary") || !!link.closest("strong"),
		keepModal: link.dataset.stopAutomaticModalRefresh === "true"
	});
}
async function loadAtoms(block) {
	try {
		await load(block);
	} catch (err) {
		console.warn("hero-banner: DSN import failed, continuing with native rendering", err);
	}
}
function unbold(el) {
	el.querySelectorAll("strong, b").forEach((bold) => bold.replaceWith(...bold.childNodes));
	return el;
}
function buildHeroCard(block, content, products, names, settings, { isBlue }) {
	const { signature } = settings;
	const card = createTag("bd-hero-card", isBlue ? { background: "brand" } : { appearance: "framed" });
	if (!isBlue && signature) card.append(createTag("span", { slot: "eyebrow" }, signature));
	if (content.badge) card.append(isBlue ? toAtom("bd-p", content.badge, {
		slot: "badge",
		class: "hero-banner__kicker"
	}) : toAtom("bd-badge", content.badge, {
		slot: "badge",
		class: "hero-banner__tag",
		variant: "brand",
		appearance: "fill",
		size: "lg"
	}));
	if (content.productName) card.append(toAtom("bd-h", content.productName, {
		slot: "badge",
		class: "hero-banner__product",
		as: content.productName.tagName.toLowerCase(),
		"visual-level": "h4",
		color: "primary"
	}));
	if (content.h1) card.append(toAtom("bd-h", content.h1, {
		slot: "title",
		class: "hero-banner__title",
		as: content.h1.tagName.toLowerCase()
	}));
	content.description.forEach((el, index) => card.append(toAtom("bd-p", /^H[1-6]$/.test(el.tagName) ? unbold(el) : el, { slot: isBlue && index > 0 ? "facts" : "description" })));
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
	} else card.append(...[...buildCtas({
		...settings,
		hasProduct: false
	}).children]);
	content.ctas.flatMap((paragraph) => [...paragraph.querySelectorAll("a")]).map(authoredCta).forEach((cta) => {
		if (isBlue && cta.classList.contains("hero-banner__cta--secondary")) cta.setAttribute("appearance", "white");
		card.append(cta);
	});
	card.querySelectorAll(":scope > bd-button").forEach((cta) => {
		cta.slot = "actions";
	});
	content.disclaimer.forEach((el) => {
		const line = toAtom("bd-p", el);
		const icon = line.firstElementChild;
		if (!(icon?.matches("span.icon") && ![...line.childNodes].slice(0, [...line.childNodes].indexOf(icon)).some((node) => node.textContent.trim()))) {
			line.slot = "caption";
			card.append(line);
			return;
		}
		const row = createTag("div", { slot: "caption" });
		row.append(icon, line);
		card.append(row);
	});
	if (isBlue && signature) card.append(createTag("span", { slot: "footer" }, signature));
	content.marks.forEach((paragraph) => paragraph.querySelectorAll("picture").forEach((picture) => {
		picture.slot = "marks";
		card.append(picture);
	}));
	if (content.picture) {
		const img = content.picture.querySelector("img");
		if (img) {
			img.loading = "eager";
			img.setAttribute("fetchpriority", "high");
		}
		content.picture.slot = "media";
		card.append(content.picture);
	}
	block.replaceChildren(card);
}
function buildPanel(block, content, products, names, settings, isProductLook) {
	const { signature } = settings;
	const copy = createTag("div", { class: "hero-banner__content" });
	if (!isProductLook && signature) copy.append(createTag("p", { class: "hero-banner__eyebrow" }, signature));
	if (content.badge) copy.append(toAtom("bd-badge", content.badge, {
		class: "hero-banner__tag",
		variant: "brand",
		appearance: "fill",
		size: "lg"
	}));
	if (content.productName) copy.append(toAtom("bd-h", content.productName, {
		class: "hero-banner__product",
		as: content.productName.tagName.toLowerCase(),
		"visual-level": "h4",
		color: "primary"
	}));
	if (content.h1) {
		const level = content.h1.tagName.toLowerCase();
		copy.append(toAtom("bd-h", content.h1, {
			class: "hero-banner__title",
			as: level,
			...level !== "h1" ? { "visual-level": "h1" } : {}
		}));
	}
	if (content.description.length) {
		const description = createTag("div", { class: "hero-banner__description" });
		description.append(...content.description.map((el) => toAtom("bd-p", /^H[1-6]$/.test(el.tagName) ? unbold(el) : el)));
		copy.append(description);
	}
	if (products.length) {
		const boxes = products.map((product, index) => {
			const box = buildPriceBox(product, names[index]?.details, settings);
			box.hidden = index > 0;
			return box;
		});
		if (products.length > 1) {
			const accessibleName = (content.description.length ? copy.querySelector(".hero-banner__description") : copy.querySelector(".hero-banner__title"))?.textContent.trim();
			copy.append(buildSelector(products, names, accessibleName, boxes));
		}
		copy.append(...boxes);
	} else {
		const ctas = buildCtas({
			...settings,
			hasProduct: false
		});
		if (ctas.children.length) copy.append(ctas);
	}
	if (content.ctas.length) {
		const authored = createTag("div", { class: "hero-banner__ctas hero-banner__ctas--authored" });
		authored.append(...content.ctas.flatMap((paragraph) => [...paragraph.querySelectorAll("a")]).map(authoredCta));
		copy.append(authored);
	}
	if (content.disclaimer.length) {
		const disclaimer = createTag("div", { class: "hero-banner__disclaimer" });
		disclaimer.append(...content.disclaimer.map((el) => {
			const line = toAtom("bd-p", el, {
				appearance: "xsmall",
				color: "muted"
			});
			const icon = line.firstElementChild;
			if (!(icon?.matches("span.icon") && ![...line.childNodes].slice(0, [...line.childNodes].indexOf(icon)).some((node) => node.textContent.trim()))) return line;
			const row = createTag("div", { class: "hero-banner__note" });
			row.append(icon, line);
			return row;
		}));
		copy.append(disclaimer);
	}
	if (content.marks.length) {
		const marks = createTag("div", { class: "hero-banner__marks" });
		content.marks.forEach((paragraph) => marks.append(...paragraph.querySelectorAll("picture")));
		copy.append(marks);
	}
	block.classList.add("ds-page-column");
	const panel = createTag("div", { class: "hero-banner__panel" });
	panel.append(copy, buildMedia(content.picture, signature, isProductLook));
	block.replaceChildren(panel);
}
async function decorate(block) {
	wrapSectionInDsSection(block);
	const settings = { ...block.closest(".section")?.dataset || {} };
	const { hardcodedLink, linksOpenInNewTab } = settings;
	const content = readContent(block.querySelector(":scope > div > div") || block);
	const products = parseProducts(settings.dropdown);
	const names = parseProductNames(settings.productnames);
	const isProductLook = block.classList.contains("product") || !block.classList.contains("card") && (!!content.productName || products.length === 1);
	block.classList.add(isProductLook ? "hero-banner--product" : "hero-banner--card");
	if (!content.picture) block.classList.add("hero-banner--no-media");
	const isBlue = !isProductLook && block.classList.contains("blue");
	if (isBlue) block.classList.add("hero-banner--blue");
	const isFramed = !isProductLook && !isBlue && block.classList.contains("framed");
	if (isFramed) block.classList.add("hero-banner--framed");
	if (isBlue || isFramed) {
		await import("../../vendor/repobit/dex-system-design/hero-card.js");
		buildHeroCard(block, content, products, names, settings, { isBlue });
	} else buildPanel(block, content, products, names, settings, isProductLook);
	const img = block.querySelector("img[fetchpriority=\"high\"]");
	if (img && !img.complete) {
		img.addEventListener("load", () => loadAtoms(block), { once: true });
		img.addEventListener("error", () => loadAtoms(block), { once: true });
	} else loadAtoms(block);
	if (hardcodedLink && page_default.name === "web-sage") block.addEventListener("click", (e) => {
		if (!e.target.closest(".hero-banner__cta--primary")) return;
		const clickEvent = new ButtonClickEvent("click", { asset: "get it free" });
		clickEvent.eventInfo = { page: generatePageLoadStartedName() };
		AdobeDataLayerService.push(clickEvent);
	});
	if (linksOpenInNewTab) block.querySelectorAll("bd-button.hero-banner__cta").forEach((cta) => {
		if (cta.href && !cta.href.includes("#")) cta.target = "_blank";
	});
}
export { decorate as default };
