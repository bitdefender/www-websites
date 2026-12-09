import { getSectionContent, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/logo-marquee/logo-marquee.js
var ASSET_SCALE = 1.5;
var GAPS = {
	default: "48",
	awards: "24"
};
var AWARD_BOX = 80;
var sizeLogo = (picture, box = Infinity) => {
	const img = picture.querySelector("img");
	if (!img) return null;
	const width = Number(img.getAttribute("width"));
	const height = Number(img.getAttribute("height"));
	img.style.display = "block";
	img.style.maxWidth = "none";
	if (width && height) {
		const scale = Math.min(1 / ASSET_SCALE, box / width, box / height);
		img.style.width = `${Math.round(width * scale)}px`;
		img.style.height = `${Math.round(height * scale)}px`;
	}
	return picture;
};
var buildTextItem = (cell) => {
	const figure = cell.querySelector("strong, b")?.textContent.trim() || "";
	const rest = cell.cloneNode(true);
	rest.querySelector("strong, b")?.remove();
	const label = rest.querySelector("p") || rest;
	const item = document.createElement("span");
	item.style.cssText = "display: inline-flex; align-items: center; gap: var(--spacing-8); --bd-paragraph-margin-bottom: 0;";
	if (figure) {
		const display = document.createElement("bd-display");
		display.setAttribute("appearance", "md");
		display.textContent = figure;
		item.append(display);
	}
	if (label.textContent.trim()) {
		const p = document.createElement("bd-p");
		p.setAttribute("appearance", "small");
		p.style.width = "min-content";
		p.append(...label.childNodes);
		item.append(p);
	}
	return item.childElementCount ? item : null;
};
var getLabel = (block, textItem) => {
	if (textItem) return textItem.textContent.replace(/\s+/g, " ").trim();
	const section = block.closest(".section");
	const wrapper = section && getSectionContent(section).querySelector(":scope > .default-content-wrapper");
	return wrapper?.querySelector(":scope > bd-section-header > bd-h[slot=\"title\"]")?.textContent.trim() || wrapper?.querySelector(":is(h1, h2, h3)")?.textContent.trim() || "";
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const awards = block.classList.contains("awards");
	const items = [];
	let textItem = null;
	[...block.querySelectorAll(":scope > div > div")].forEach((cell) => {
		const pictures = [...cell.querySelectorAll("picture")];
		if (pictures.length) {
			pictures.forEach((picture) => {
				const logo = sizeLogo(picture, awards ? AWARD_BOX : Infinity);
				if (logo) items.push(logo);
			});
			return;
		}
		if (!cell.textContent.trim()) return;
		const item = buildTextItem(cell);
		if (!item) return;
		if (!textItem) textItem = item;
		items.push(item);
	});
	if (!items.length) {
		block.replaceChildren();
		return;
	}
	const marquee = document.createElement("bd-logo-marquee");
	marquee.setAttribute("gap", awards ? GAPS.awards : GAPS.default);
	marquee.toggleAttribute("without-pause-button", true);
	const label = getLabel(block, textItem);
	if (label) marquee.setAttribute("label", label);
	marquee.append(...items);
	try {
		await load(marquee);
	} catch (err) {
		console.warn("logo-marquee: DSN import failed, continuing with native rendering", err);
	}
	block.replaceChildren(marquee);
}
export { decorate as default };
