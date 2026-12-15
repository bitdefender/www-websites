import { load } from "../../vendor/repobit/dex-system-design/loader.js";
import { decorateIcons } from "../../scripts/lib-franklin.js";
import { matchHeights, slotIcon, splitAroundHeading, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
// src/blocks/awards/awards.js
var APPEARANCES = {
	"awards-compact": "compact-panel",
	"awards-extended": "panel"
};
var HEADINGS = "h1, h2, h3, h4, h5, h6";
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
/** An element for one of a component's slots, holding the copy. */
var slotted = (tag, slot, copy, attributes = {}) => {
	const el = document.createElement(tag);
	el.slot = slot;
	Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value));
	el.textContent = copy;
	return el;
};
/** The mark's picture as a bd-award: the mark itself, as high as the layout draws it. */
var buildMark = (img) => {
	const award = document.createElement("bd-award");
	const mark = document.createElement("bd-img");
	mark.slot = "media";
	mark.setAttribute("src", img.currentSrc || img.src);
	mark.setAttribute("alt", img.getAttribute("alt") || "");
	mark.setAttribute("fit", "contain");
	award.append(mark);
	return award;
};
/** The icon, eyebrow, title and description the rows before the marks hold. */
var buildHeader = (rows) => {
	const cells = rows.flatMap((row) => [...row.children]);
	const heading = rows.map((row) => row.querySelector(HEADINGS)).find(Boolean);
	const icon = rows.map((row) => row.querySelector("img")).find(Boolean);
	const headingCell = heading && cells.find((cell) => cell.contains(heading));
	const copy = [...(headingCell || rows[0] || document.body).querySelectorAll("p")].filter((p) => text(p) && !p.querySelector("picture, img"));
	const { before } = splitAroundHeading(headingCell, copy);
	const description = cells.filter((cell) => !cell.querySelector(HEADINGS) && !cell.querySelector("img")).map(text).filter(Boolean).join(" ");
	const parts = [];
	if (icon) {
		const logo = document.createElement("bd-img");
		logo.slot = "icon";
		logo.setAttribute("src", icon.currentSrc || icon.src);
		logo.setAttribute("alt", icon.getAttribute("alt") || "");
		logo.setAttribute("fit", "contain");
		parts.push(logo);
	}
	if (before.length) parts.push(slotted("span", "eyebrow", before.map(text).join(" ")));
	if (text(heading)) parts.push(slotted("bd-h", "title", text(heading), { as: "h3" }));
	if (description) parts.push(slotted("bd-p", "description", description));
	return parts;
};
/** A cell as a bd-card: its icon, its heading and its copy. */
var buildCard = (cell) => {
	const card = document.createElement("bd-card");
	const span = cell.querySelector(".icon");
	const icon = span && slotIcon(span);
	if (icon) card.append(icon);
	const title = [...cell.querySelectorAll(HEADINGS)].find((h) => !h.querySelector(".icon") && text(h));
	if (title) card.append(slotted("bd-h", "title", text(title), { as: "h3" }));
	const copy = [...cell.querySelectorAll("p")].map(text).filter(Boolean).join(" ");
	if (copy) card.append(slotted("bd-p", "description", copy));
	return card;
};
/**
* The rows after the marks as the footer: a row of one plain cell is the
* heading and the paragraph over the cards, and a row with an icon or more
* cells is a row of cards.
*/
var buildFooter = (rows) => {
	const parts = [];
	const cards = [];
	rows.forEach((row) => {
		const cells = [...row.children];
		if (cells.length > 1 || row.querySelector(".icon")) {
			cards.push(...cells.filter((cell) => text(cell)).map(buildCard));
			return;
		}
		const heading = row.querySelector(HEADINGS);
		if (text(heading)) parts.push(slotted("bd-h", "footer", text(heading), { as: "h3" }));
		const copy = [...row.querySelectorAll("p")].map(text).filter(Boolean).join(" ");
		if (copy) parts.push(slotted("bd-p", "footer", copy));
	});
	if (cards.length) {
		const grid = document.createElement("bd-card-grid");
		grid.slot = "footer";
		grid.setAttribute("appearance", "awards");
		grid.append(...cards);
		parts.push(grid);
	}
	return parts;
};
async function decorateDs(block, appearance) {
	wrapSectionInDsSection(block);
	await decorateIcons(block);
	const rows = [...block.children];
	const marksAt = rows.findIndex((row) => row.querySelectorAll("img").length > 1);
	const split = marksAt === -1 ? rows.length : marksAt;
	const awards = document.createElement("bd-awards");
	awards.setAttribute("layout", "bar");
	awards.setAttribute("appearance", appearance);
	awards.setAttribute("capitalize", "");
	awards.append(...buildHeader(rows.slice(0, split)));
	if (marksAt !== -1) awards.append(...[...rows[marksAt].querySelectorAll("img")].map(buildMark));
	awards.append(...buildFooter(rows.slice(split + 1)));
	try {
		await load(awards);
	} catch (err) {
		console.warn("awards: DSN import failed, keeping the authored content", err);
		return;
	}
	block.classList.remove("awards-component");
	block.replaceChildren(awards);
}
function loadSfBadgeScript(variant) {
	const src = `https://b.sf-syn.com/badge_js?sf_id=3929827&variant_id=${variant}`;
	if ([...document.scripts].some((s) => s.src === src)) return;
	const script = document.createElement("script");
	script.src = src;
	script.async = true;
	document.body.appendChild(script);
}
async function decorate(block) {
	const section = block.closest(".section");
	const { dynamicAwards, variantIds } = section.dataset;
	const style = Object.keys(APPEARANCES).find((name) => section.classList.contains(name));
	if (style && !dynamicAwards) {
		await decorateDs(block, APPEARANCES[style]);
		return;
	}
	const countChildren = (parent) => parent.children.length;
	[...block.children].forEach((child) => {
		if (countChildren(child) === 2 || countChildren(child) === 3) {
			child.classList.add("cards");
			matchHeights(child, "p:not(:has(.icon))");
			matchHeights(child, "h3");
			[...child.children].forEach((card) => {
				card.classList.add("card");
			});
		}
	});
	if (dynamicAwards) {
		const target = block.querySelector(".awards > div:last-of-type > div:last-of-type");
		if (!target) return;
		if (variantIds) variantIds.split(",").forEach((variantId) => {
			const badge = document.createElement("p");
			badge.className = "sf-root";
			badge.dataset.id = "3929827";
			badge.dataset.variantId = variantId.trim();
			badge.dataset.badge = variantId.trim() === "tbs" ? "partner" : "light-partner";
			badge.style.width = "125px";
			target.appendChild(badge);
			loadSfBadgeScript(variantId.trim());
		});
	}
}
export { decorate as default };
