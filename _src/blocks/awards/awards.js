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
/** A list of the description as a bd-list, its items' inline markup kept. */
var buildList = (list) => {
	const bdList = document.createElement("bd-list");
	bdList.slot = "description";
	bdList.setAttribute("type", list.tagName === "OL" ? "ordered" : "unordered");
	bdList.setAttribute("spacing", "md");
	bdList.setAttribute("appearance", "default");
	bdList.setAttribute("orientation", "vertical");
	[...list.querySelectorAll(":scope > li")].forEach((li) => {
		const item = document.createElement("bd-li");
		item.setAttribute("appearance", "bullet");
		item.setAttribute("size", "md");
		const copy = document.createElement("bd-p");
		copy.textContent = text(li);
		item.append(copy);
		bdList.append(item);
	});
	return bdList;
};
/** The description a cell holds: a bd-p for each paragraph and a bd-list for each list. */
var buildDescription = (cell) => {
	const blocks = [...cell.children].filter((el) => el.matches("p, ul, ol, div"));
	if (!blocks.length) return text(cell) ? [slotted("bd-p", "description", text(cell))] : [];
	return blocks.flatMap((el) => {
		if (el.matches("ul, ol")) return [buildList(el)];
		return text(el) ? [slotted("bd-p", "description", text(el))] : [];
	});
};
/**
* The icon, eyebrow, title and description the rows before the marks hold.
* The title is the heading; an author who wrote it as a paragraph beside the
* icon gets it as the last of that cell's paragraphs.
*/
var buildHeader = (rows) => {
	if (!rows.length) return [];
	const cells = rows.flatMap((row) => [...row.children]);
	const headingEl = rows.map((row) => row.querySelector(HEADINGS)).find(Boolean);
	const iconSpan = rows.map((row) => row.querySelector(".icon")).find(Boolean);
	const icon = rows.map((row) => row.querySelector("img:not(.icon img)")).find(Boolean);
	const titleCell = headingEl ? cells.find((cell) => cell.contains(headingEl)) : cells.find((cell) => cell.querySelector("img, .icon"));
	const copy = [...titleCell?.querySelectorAll("p") || []].filter((p) => text(p) && !p.querySelector("picture, img, .icon"));
	const isEyebrow = (p) => p.firstElementChild?.matches("em") && text(p.firstElementChild) === text(p);
	const title = headingEl || copy.filter((p) => !isEyebrow(p)).at(-1);
	const before = headingEl ? splitAroundHeading(titleCell, copy).before : copy.filter((p) => p !== title);
	const parts = [];
	const svgIcon = iconSpan && slotIcon(iconSpan, { size: "3xl" });
	if (svgIcon) parts.push(svgIcon);
	else if (icon) {
		const logo = document.createElement("bd-img");
		logo.slot = "icon";
		logo.setAttribute("src", icon.currentSrc || icon.src);
		logo.setAttribute("alt", icon.getAttribute("alt") || "");
		logo.setAttribute("fit", "contain");
		parts.push(logo);
	}
	if (before.length) parts.push(slotted("span", "eyebrow", before.map(text).join(" ")));
	if (text(title)) parts.push(slotted("bd-h", "title", text(title), { as: "h3" }));
	[...titleCell?.querySelectorAll(HEADINGS) || []].filter((h) => h !== headingEl && text(h)).forEach((h) => parts.push(slotted("bd-p", "description", text(h))));
	cells.filter((cell) => cell !== titleCell && !cell.querySelector(`${HEADINGS}, img`)).forEach((cell) => parts.push(...buildDescription(cell)));
	return parts;
};
/** True for a link that is all its paragraph or cell holds: the author's button. */
var isAction = (a) => text(a.closest("p, div")) === text(a);
/** An authored link as a bd-button for a slot: bold is primary, italic secondary. */
var buildAction = (link, slot) => {
	const button = document.createElement("bd-button");
	button.slot = slot;
	button.setAttribute("appearance", link.closest("em") && !link.closest("strong") ? "secondary" : "primary");
	button.setAttribute("href", link.getAttribute("href") || "");
	button.textContent = text(link);
	return button;
};
/** The paragraphs of a cell that are copy, not a button's link. */
var copyOf = (root) => [...root.querySelectorAll("p")].filter((p) => text(p) && ![...p.querySelectorAll("a")].some(isAction)).map(text).join(" ");
/** A cell as a bd-card: its icon, its heading, its copy and its buttons. */
var buildCard = (cell) => {
	const card = document.createElement("bd-card");
	const span = cell.querySelector(".icon");
	const icon = span && slotIcon(span);
	if (icon) card.append(icon);
	const title = [...cell.querySelectorAll(HEADINGS)].find((h) => !h.querySelector(".icon") && text(h));
	if (title) card.append(slotted("bd-h", "title", text(title), { as: "h3" }));
	const copy = copyOf(cell);
	if (copy) {
		const description = document.createElement("bd-p");
		description.textContent = copy;
		card.append(description);
	}
	[...cell.querySelectorAll("a")].filter(isAction).forEach((link) => card.append(buildAction(link, "actions")));
	return card;
};
/**
* The rows after the marks as the footer: a row of one plain cell is the
* heading and the paragraph over the cards, and a row with an icon or more
* cells is a row of cards. A link alone in a row's cell is a button under
* the cards.
*/
var buildFooter = (rows) => {
	const parts = [];
	const cards = [];
	const actions = [];
	rows.forEach((row) => {
		const cells = [...row.children];
		if (cells.length > 1 || row.querySelector(".icon")) {
			cards.push(...cells.filter((cell) => text(cell)).map(buildCard));
			return;
		}
		const heading = row.querySelector(HEADINGS);
		if (text(heading)) parts.push(slotted("bd-h", "footer", text(heading), { as: "h3" }));
		const copy = copyOf(row);
		if (copy) parts.push(slotted("bd-p", "footer", copy));
		actions.push(...[...row.querySelectorAll("a")].filter(isAction).map((link) => buildAction(link, "footer")));
	});
	if (cards.length) {
		const grid = document.createElement("bd-card-grid");
		grid.slot = "footer";
		if (cards.length > 2) cards.forEach((card) => card.setAttribute("appearance", "awards"));
		grid.setAttribute("appearance", cards.length > 2 ? "fill" : "awards");
		grid.append(...cards);
		parts.push(grid);
	}
	parts.push(...actions);
	return parts;
};
async function decorateDs(block, appearance) {
	wrapSectionInDsSection(block);
	await decorateIcons(block);
	const rows = [...block.children];
	const picturesIn = (row) => row.querySelectorAll("img:not(.icon img)").length;
	const marksAt = rows.findIndex((row, i) => picturesIn(row) > 1 || i > 0 && picturesIn(row) > 0);
	const split = marksAt === -1 ? rows.length : marksAt;
	const awards = document.createElement("bd-awards");
	awards.setAttribute("layout", "bar");
	awards.setAttribute("appearance", appearance);
	awards.setAttribute("capitalize", "");
	awards.append(...buildHeader(rows.slice(0, split)));
	if (marksAt !== -1) awards.append(...[...rows[marksAt].querySelectorAll("img:not(.icon img)")].map(buildMark));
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
	if (!(dynamicAwards || block.matches(".vsb"))) {
		await decorateDs(block, APPEARANCES[Object.keys(APPEARANCES).find((name) => section.classList.contains(name))] || "panel");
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
