import { load } from "../../vendor/repobit/dex-system-design/loader.js";
import { hasFullWidthHeader, setImageSources, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
// src/blocks/tabs-component/tabs-component.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var buildHeader = (titleRow, subtitleRow, section) => {
	const heading = titleRow?.querySelector("h1, h2, h3, h4, h5, h6");
	const eyebrow = [...titleRow?.querySelectorAll("p") || []].find((p) => text(p) && !p.querySelector("picture"));
	const lead = text(subtitleRow) ? subtitleRow : null;
	const bareTitle = !heading && !eyebrow ? text(titleRow) : "";
	if (!heading && !eyebrow && !bareTitle && !lead) return null;
	const header = document.createElement("bd-section-header");
	header.setAttribute("layout", "centered");
	if (hasFullWidthHeader(section)) header.setAttribute("full-width", "");
	if (eyebrow) {
		const span = document.createElement("span");
		span.slot = "eyebrow";
		span.textContent = text(eyebrow);
		header.append(span);
	}
	if (heading) {
		const title = document.createElement("bd-h");
		title.slot = "title";
		title.setAttribute("as", heading.tagName.toLowerCase());
		title.textContent = text(heading);
		if (heading.id) header.id = heading.id;
		header.append(title);
	} else if (bareTitle) {
		const title = document.createElement("bd-h");
		title.slot = "title";
		title.setAttribute("as", "h2");
		title.textContent = bareTitle;
		header.append(title);
	}
	if (lead) {
		const description = document.createElement("bd-p");
		description.slot = "description";
		description.append(...(lead.querySelector("p") || lead.firstElementChild || lead).childNodes);
		header.append(description);
	}
	return header;
};
var buildTab = (cell, index) => {
	const tab = document.createElement("bd-tab");
	tab.setAttribute("panel", `tab-${index + 1}`);
	const picture = cell.querySelector("picture");
	const label = text(cell);
	if (picture && label) {
		picture.querySelector("img")?.setAttribute("alt", "");
		tab.setAttribute("aria-label", label);
		const content = document.createElement("span");
		content.className = "tab-content";
		const words = document.createElement("span");
		words.className = "tab-label";
		words.textContent = label;
		content.append(picture, words);
		tab.append(content);
	} else if (picture) {
		const img = picture.querySelector("img");
		if (img && !img.getAttribute("alt")) img.setAttribute("alt", "");
		tab.append(picture);
	} else tab.textContent = text(cell);
	return tab;
};
var toImg = (img) => {
	const media = document.createElement("bd-img");
	media.slot = "media";
	setImageSources(img, media);
	media.setAttribute("alt", img.getAttribute("alt") || "");
	["width", "height"].forEach((name) => img.getAttribute(name) && media.setAttribute(name, img.getAttribute(name)));
	media.setAttribute("loading", "lazy");
	media.setAttribute("fit", "cover");
	return media;
};
var toButton = (a) => {
	const button = document.createElement("bd-button");
	button.slot = "actions";
	button.className = "button";
	const bold = a.closest("strong, b") || a.classList.contains("primary");
	button.setAttribute("appearance", bold ? "accent" : "tertiary");
	button.setAttribute("href", a.getAttribute("href") || "");
	if (a.target) button.setAttribute("target", a.target);
	button.textContent = text(a);
	return button;
};
var toList = (list) => {
	const bdList = document.createElement("bd-list");
	bdList.setAttribute("type", list.tagName === "OL" ? "ordered" : "unordered");
	bdList.setAttribute("spacing", "md");
	[...list.querySelectorAll(":scope > li")].forEach((li) => {
		const item = document.createElement("bd-li");
		const words = document.createElement("bd-p");
		words.setAttribute("appearance", "regular");
		words.append(...li.childNodes);
		item.append(words);
		bdList.append(item);
	});
	return bdList;
};
var splitRow = (row) => {
	const cells = [...row.children];
	const media = cells.find((cell) => cell.querySelector("picture") && !text(cell));
	const copy = cells.find((cell) => cell !== media && text(cell));
	return {
		media,
		copy,
		mediaFirst: !!media && !!copy && cells.indexOf(media) < cells.indexOf(copy)
	};
};
var buildPanel = (row, index, imageLeft) => {
	const panel = document.createElement("bd-tab-panel");
	panel.setAttribute("name", `tab-${index + 1}`);
	const feature = document.createElement("bd-features-tab");
	const { media, copy, mediaFirst } = splitRow(row);
	feature.setAttribute("appearance", "compact");
	if (imageLeft || mediaFirst) feature.setAttribute("reverse", "");
	const img = media?.querySelector("picture img");
	if (img) feature.append(toImg(img));
	let title = null;
	[...copy?.children || []].forEach((el) => {
		if (/^H[1-6]$/.test(el.tagName)) {
			if (title) return;
			title = document.createElement("bd-h");
			title.slot = "title";
			title.setAttribute("as", el.tagName.toLowerCase());
			title.textContent = text(el);
			feature.append(title);
		} else if (el.tagName === "UL" || el.tagName === "OL") feature.append(toList(el));
		else if (el.tagName === "P" && text(el) && !el.querySelector("a, picture")) {
			const paragraph = document.createElement("bd-p");
			paragraph.setAttribute("appearance", "regular");
			paragraph.append(...el.childNodes);
			feature.append(paragraph);
		}
	});
	copy?.querySelectorAll("a").forEach((a) => feature.append(toButton(a)));
	panel.append(feature);
	return panel;
};
async function decorate(block, options) {
	if (options) {
		block = block.querySelector(".block");
		block.closest(".section").classList.add("we-container");
	} else wrapSectionInDsSection(block);
	const [titleRow, subtitleRow, tabsRow, ...panelRows] = block.children;
	const header = buildHeader(titleRow, subtitleRow, block.closest(".section"));
	const group = document.createElement("bd-tab-group");
	const tabs = [...tabsRow?.children || []].map(buildTab);
	group.append(...tabs, ...panelRows.slice(0, tabs.length).map((row, index) => buildPanel(row, index, block.classList.contains("image-left"))));
	if (header?.querySelector("bd-h")) group.setAttribute("label", text(header.querySelector("bd-h")));
	const content = document.createDocumentFragment();
	if (header) content.append(header);
	content.append(group);
	try {
		await load(content);
	} catch (err) {
		console.warn("tabs-component: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(content);
	window.dispatchEvent(new CustomEvent("shadowDomLoaded"), {
		bubbles: true,
		composed: true
	});
}
export { decorate as default };
