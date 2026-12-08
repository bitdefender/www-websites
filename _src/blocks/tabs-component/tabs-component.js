import { hasFullWidthHeader, setImageSources, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/tabs-component/tabs-component.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var buildHeader = (titleRow, subtitleRow, section) => {
	const heading = titleRow?.querySelector("h1, h2, h3, h4, h5, h6");
	const eyebrow = [...titleRow?.querySelectorAll("p") || []].find((p) => text(p) && !p.querySelector("picture"));
	const lead = text(subtitleRow) ? subtitleRow : null;
	if (!heading && !eyebrow && !lead) return null;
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
	if (picture) {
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
var buildPanel = (row, index, imageLeft) => {
	const panel = document.createElement("bd-tab-panel");
	panel.setAttribute("name", `tab-${index + 1}`);
	const feature = document.createElement("bd-features-tab");
	if (imageLeft) {
		feature.setAttribute("reverse", "");
		feature.setAttribute("appearance", "compact");
	}
	const img = row.querySelector("picture img");
	if (img) feature.append(toImg(img));
	const copy = row.children[1] || row.children[0];
	const heading = copy?.querySelector("h1, h2, h3, h4, h5, h6");
	if (heading) {
		const title = document.createElement("bd-h");
		title.slot = "title";
		title.setAttribute("as", heading.tagName.toLowerCase());
		title.textContent = text(heading);
		feature.append(title);
	}
	[...copy?.querySelectorAll("p") || []].filter((p) => text(p) && !p.querySelector("a, picture")).forEach((p) => {
		const paragraph = document.createElement("bd-p");
		paragraph.setAttribute("appearance", "regular");
		paragraph.append(...p.childNodes);
		feature.append(paragraph);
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
