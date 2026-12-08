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
/**
* The card band: the showcase in a rounded band in the page column, the
* header its copy and the rows its end column. A dark section's theme moves
* onto the band, so the section keeps the page's ground round it.
*/
var decorateCard = async (block, header) => {
	const section = block.closest(".section");
	const dark = section?.dataset.theme === "dark";
	const showcase = document.createElement("bd-showcase");
	if (header) {
		const wrapper = header.parentElement;
		if (header.id) showcase.id = header.id;
		showcase.append(header);
		if (wrapper?.matches(".default-content-wrapper") && !wrapper.children.length) wrapper.remove();
	}
	const end = document.createElement("div");
	end.slot = "media";
	end.className = "showcase-card-rows";
	[...block.children].forEach((row) => {
		const cell = row.firstElementChild;
		if (!cell || !text(cell)) return;
		const a = cell.querySelector("a");
		if (a && !text(cell).replace(text(a), "")) end.append(toCardLink(a, dark));
		else end.append(toCardLine(cell));
	});
	if (end.children.length) showcase.append(end);
	const band = document.createElement("div");
	band.className = "showcase-card-band";
	if (dark) {
		band.dataset.theme = "dark";
		delete section.dataset.theme;
	}
	band.append(showcase);
	const column = document.createElement("div");
	column.className = "showcase-card ds-page-column";
	column.append(band);
	try {
		await load(column);
	} catch (err) {
		console.warn("showcase: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(column);
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const header = await liftSectionHeader(block);
	if (block.classList.contains("card")) {
		await decorateCard(block, header);
		return;
	}
	const dark = block.closest("[data-theme=\"dark\"]") !== null;
	const backdrop = block.classList.contains("backdrop");
	const showcase = document.createElement("bd-showcase");
	if (backdrop) showcase.setAttribute("appearance", "backdrop");
	if (header) {
		const wrapper = header.parentElement;
		if (header.id) showcase.id = header.id;
		showcase.append(header);
		if (wrapper?.matches(".default-content-wrapper") && !wrapper.children.length) wrapper.remove();
	}
	[...block.children].forEach((row) => {
		const cell = row.firstElementChild;
		if (!cell) return;
		const img = cell.querySelector("picture img");
		if (img) showcase.append(toImg(img, "media"));
		else if (cell.querySelector("h1, h2, h3, h4, h5, h6")) showcase.append(toCard(cell));
		else if (cell.querySelector("a") && !text(cell).replace(text(cell.querySelector("a")), "")) {
			const button = toButton(cell.querySelector("a"), dark);
			if (backdrop && button.getAttribute("appearance") === "white") {
				const field = document.createElement("bd-omni-field");
				field.append(button);
				showcase.append(field);
			} else showcase.append(button);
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
