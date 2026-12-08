import { getSectionContent, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/sensor-layer/sensor-layer.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
/** The site icon an authored :icon: names, in the given slot. */
var toIcon = (cell, slot = "icon") => {
	const span = cell?.querySelector("span.icon");
	const name = span && [...span.classList].find((c) => c.startsWith("icon-"))?.slice(5);
	if (!name) return null;
	const icon = document.createElement("bd-img");
	icon.slot = slot;
	icon.setAttribute("src", `/common/icons/${name}.svg`);
	icon.setAttribute("alt", "");
	return icon;
};
var span = (slot, value) => {
	const el = document.createElement("span");
	el.slot = slot;
	el.textContent = value;
	return el;
};
/** A node of the picture: its own words, and its named parts. */
var buildNode = (kind, words, parts = {}, media = null) => {
	const node = document.createElement("bd-sensor-layer-node");
	node.setAttribute("kind", kind);
	if (media) node.append(media);
	if (words) node.append(document.createTextNode(words));
	Object.entries(parts).forEach(([slot, value]) => value && node.append(span(slot, value)));
	return node;
};
var youMedia = (cell) => {
	const img = cell?.querySelector("picture img, img");
	if (!img) return null;
	const media = document.createElement("img");
	media.slot = "media";
	media.src = img.currentSrc || img.src;
	media.alt = "";
	return media;
};
var buildNotice = ([eyebrowCell, endCell, headlineCell, descriptionCell]) => {
	const notice = document.createElement("bd-sensor-layer-notice");
	if (text(eyebrowCell)) notice.append(span("eyebrow", text(eyebrowCell)));
	if (text(endCell)) notice.append(span("end", text(endCell)));
	if (text(headlineCell)) notice.append(document.createTextNode(text(headlineCell)));
	if (text(descriptionCell)) notice.append(span("description", text(descriptionCell)));
	return notice;
};
var buildItem = ([iconCell, copyCell]) => {
	const item = document.createElement("bd-sensor-layer-item");
	const icon = toIcon(iconCell);
	if (icon) item.append(icon);
	const heading = copyCell?.querySelector("h1, h2, h3, h4, h5, h6");
	if (heading) {
		const title = document.createElement("bd-h");
		title.slot = "title";
		title.setAttribute("as", heading.tagName.toLowerCase());
		title.textContent = text(heading);
		item.append(title);
	}
	const paragraphs = [...copyCell?.querySelectorAll("p") || []].filter((p) => text(p) && !p.querySelector(".icon"));
	const footer = paragraphs.length > 1 ? paragraphs.pop() : null;
	paragraphs.forEach((p) => {
		const description = document.createElement("bd-p");
		description.slot = "description";
		description.append(...p.childNodes);
		item.append(description);
	});
	if (footer) {
		const el = document.createElement("span");
		el.slot = "footer";
		el.append(...footer.childNodes);
		item.append(el);
	}
	return item;
};
/** The section's copy, into the layer's own badge, title and description. */
var takeHeader = (block, layer) => {
	const wrapper = getSectionContent(block.closest(".section"))?.querySelector(":scope > .default-content-wrapper");
	const heading = wrapper?.querySelector("h1, h2, h3");
	if (!heading) return;
	const before = heading.previousElementSibling;
	if (before?.matches("p") && text(before)) {
		const badge = document.createElement("bd-badge");
		badge.slot = "badge";
		badge.setAttribute("appearance", "fill");
		badge.setAttribute("variant", "brand");
		badge.setAttribute("size", "lg");
		badge.textContent = text(before);
		layer.append(badge);
	}
	const title = document.createElement("bd-h");
	title.slot = "title";
	title.setAttribute("as", heading.tagName.toLowerCase());
	title.textContent = text(heading);
	if (heading.id) layer.id = heading.id;
	layer.append(title);
	let next = heading.nextElementSibling;
	while (next) {
		if (next.matches("p") && text(next)) {
			const description = document.createElement("bd-p");
			description.slot = "description";
			if (next.children.length === 1 && next.firstElementChild.matches("strong, b") && text(next.firstElementChild) === text(next)) {
				description.setAttribute("font-weight", "bold");
				description.textContent = text(next);
			} else description.append(...next.childNodes);
			layer.append(description);
		}
		next = next.nextElementSibling;
	}
	wrapper.remove();
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const layer = document.createElement("bd-sensor-layer");
	layer.toggleAttribute("without-pause-button", true);
	takeHeader(block, layer);
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		const [a, b, c] = cells.map(text);
		if (key === "label") layer.setAttribute("label", a);
		else if (key === "you") layer.append(buildNode("you", b, {}, youMedia(cells[0])));
		else if (key === "hub" || key === "attacker") layer.append(buildNode(key, a));
		else if (key === "sensor") layer.append(buildNode("sensor", a, {
			label: b,
			caption: c
		}));
		else if (key === "threat") layer.append(buildNode("threat", a, { caption: b }));
		else if (key === "notice") layer.append(buildNotice(cells));
		else if (key === "item") layer.append(buildItem(cells));
	});
	try {
		await load(layer);
	} catch (err) {
		console.warn("sensor-layer: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(layer);
}
export { decorate as default };
