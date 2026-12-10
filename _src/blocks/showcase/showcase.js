import { liftSectionHeader, setImageSources, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/showcase/showcase.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var toImg = (img, slot) => {
	const media = document.createElement("bd-img");
	if (slot) media.slot = slot;
	setImageSources(img, media);
	media.setAttribute("alt", img.alt || "");
	["width", "height"].forEach((name) => img.getAttribute(name) && media.setAttribute(name, img.getAttribute(name)));
	media.setAttribute("loading", "lazy");
	return media;
};
var toButton = (a, dark) => {
	const button = document.createElement("bd-button");
	const strong = a.closest("strong, b");
	button.setAttribute("appearance", strong ? "accent" : dark ? "white" : "tertiary");
	button.setAttribute("href", a.getAttribute("href") || "");
	if (a.target) button.setAttribute("target", a.target);
	button.textContent = text(a);
	return button;
};
var toCard = (cell) => {
	const card = document.createElement("bd-card");
	card.setAttribute("background", "tint");
	const heading = cell.querySelector("h1, h2, h3, h4, h5, h6");
	const title = document.createElement("bd-h");
	title.slot = "title";
	title.setAttribute("as", heading.tagName.toLowerCase());
	title.textContent = text(heading);
	card.append(title);
	const copy = [...cell.querySelectorAll("p")].find((p) => !p.querySelector("a") && text(p));
	if (copy) {
		const description = document.createElement("bd-p");
		description.slot = "description";
		description.append(...copy.childNodes);
		card.append(description);
	}
	const a = cell.querySelector("a");
	if (a) {
		const link = document.createElement("bd-link");
		link.slot = "actions";
		link.setAttribute("href", a.getAttribute("href") || "");
		link.textContent = text(a);
		card.append(link);
	}
	return card;
};
var toLine = (cell) => {
	const line = document.createElement("bd-p");
	line.className = "showcase-line";
	line.setAttribute("appearance", "large");
	line.setAttribute("font-weight", "bold");
	const source = cell.querySelector("p") || cell;
	line.append(...source.childNodes);
	return line;
};
/** A timeline step: the author's tag, then the author's words. */
var toStep = (tagCell, textCell, upcoming) => {
	const step = document.createElement("bd-timeline-item");
	if (upcoming) step.setAttribute("upcoming", "");
	const tag = document.createElement("bd-tag");
	tag.slot = "label";
	tag.setAttribute("appearance", "chip");
	tag.setAttribute("variant", "brand");
	tag.textContent = text(tagCell);
	const words = document.createElement("bd-p");
	words.setAttribute("appearance", "regular");
	const source = textCell.querySelector("p") || textCell;
	words.append(...source.childNodes);
	step.append(tag, words);
	return step;
};
/** A card band's line of copy: a plain paragraph, its bold run the page's bold. */
var toCardLine = (cell) => {
	const line = document.createElement("bd-p");
	line.setAttribute("appearance", "regular");
	const source = cell.querySelector("p") || cell;
	line.append(...source.childNodes);
	return line;
};
var toCardLink = (a, dark) => {
	const link = document.createElement("bd-link");
	link.setAttribute("href", a.getAttribute("href") || "");
	if (a.target) link.setAttribute("target", a.target);
	link.setAttribute("appearance", "bold");
	link.setAttribute("arrow", "");
	if (dark) link.setAttribute("surface", "dark");
	link.textContent = text(a);
	return link;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const header = await liftSectionHeader(block);
	const section = block.closest(".section");
	const dark = block.closest("[data-theme=\"dark\"]") !== null;
	const backdrop = block.classList.contains("backdrop");
	const card = block.classList.contains("card");
	const showcase = document.createElement("bd-showcase");
	if (backdrop) showcase.setAttribute("appearance", "backdrop");
	if (card) {
		showcase.setAttribute("background", dark ? "dark" : "tint");
		if (dark) delete section.dataset.theme;
	}
	if (header) {
		const wrapper = header.parentElement;
		if (header.id) showcase.id = header.id;
		showcase.append(header);
		if (wrapper?.matches(".default-content-wrapper") && !wrapper.children.length) wrapper.remove();
	}
	let rows;
	let timeline;
	[...block.children].forEach((row) => {
		const cell = row.firstElementChild;
		if (!cell) return;
		const second = cell.nextElementSibling;
		if (second && text(cell) && text(second) && !cell.querySelector("a, picture")) {
			if (!timeline) {
				timeline = document.createElement("bd-timeline");
				showcase.append(timeline);
			}
			timeline.append(toStep(cell, second, timeline.children.length > 0));
			return;
		}
		const img = cell.querySelector("picture img");
		const a = cell.querySelector("a");
		if (img) showcase.append(toImg(img, "media"));
		else if (cell.querySelector("h1, h2, h3, h4, h5, h6")) showcase.append(toCard(cell));
		else if (a && !text(cell).replace(text(a), "")) {
			if (card && !backdrop) {
				showcase.append(toCardLink(a, dark));
				return;
			}
			const button = toButton(a, dark);
			if (backdrop && button.getAttribute("appearance") === "white") {
				const field = document.createElement("bd-omni-field");
				field.append(button);
				showcase.append(field);
			} else showcase.append(button);
		} else if (text(cell) && card) {
			if (!rows) {
				rows = document.createElement("bd-grid");
				rows.setAttribute("cols", "1");
				rows.setAttribute("cols-md", "2");
				rows.setAttribute("cols-lg", "2");
				rows.setAttribute("gap", "md");
				showcase.append(rows);
			}
			rows.append(toCardLine(cell));
		} else if (text(cell)) showcase.append(toLine(cell));
	});
	if (backdrop && !showcase.querySelector("[slot=\"media\"]")) {
		const globe = document.createElement("bd-omni-globe");
		globe.slot = "media";
		showcase.append(globe);
	}
	try {
		await load(showcase);
	} catch (err) {
		console.warn("showcase: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(showcase);
}
export { decorate as default };
