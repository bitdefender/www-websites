import { dsIcon, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/privacy-table/privacy-table.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var span = (slot, value) => {
	const el = document.createElement("span");
	el.slot = slot;
	el.textContent = value;
	return el;
};
var wordsOf = (cell) => {
	const copy = cell?.cloneNode(true);
	copy?.querySelectorAll(".icon").forEach((icon) => icon.remove());
	return text(copy);
};
var iconName = (cell) => [...cell?.querySelector(".icon")?.classList || []].find((cls) => cls.startsWith("icon-"))?.substring(5);
var iconOf = async (cell) => {
	const name = iconName(cell);
	if (!name) return null;
	const icon = await dsIcon(name);
	if (icon) return icon;
	const img = document.createElement("bd-img");
	img.setAttribute("src", `/common/icons/${name}.svg`);
	img.setAttribute("alt", "");
	return img;
};
var factsOf = (cell) => {
	const items = [...cell?.querySelectorAll("li") || []].map(text).filter(Boolean);
	if (items.length) return items;
	return text(cell).split(",").map((fact) => fact.trim()).filter(Boolean);
};
var buildRow = async ([eventCell, factsCell, labelCell, sampleCell]) => {
	const row = document.createElement("bd-privacy-table-item");
	const icon = await iconOf(eventCell);
	if (icon) {
		icon.slot = "icon";
		row.append(icon);
	}
	const title = wordsOf(eventCell);
	if (title) {
		const heading = document.createElement("bd-h");
		heading.slot = "title";
		heading.setAttribute("as", "h3");
		heading.textContent = title;
		row.append(heading);
	}
	factsOf(factsCell).forEach((fact) => {
		const tag = document.createElement("bd-tag");
		tag.setAttribute("variant", "brand");
		tag.textContent = fact;
		row.append(tag);
	});
	if (text(labelCell)) row.append(span("label", text(labelCell)));
	if (text(sampleCell)) row.append(span("sample", text(sampleCell)));
	return row;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const table = document.createElement("bd-privacy-table");
	table.className = "ds-page-column";
	const rows = [];
	let note = "";
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		if (key === "columns") {
			const [uses, never] = cells.map(text);
			if (uses) table.append(span("uses", uses));
			if (never) table.append(span("never", never));
		} else if (key === "row") rows.push(buildRow(cells));
		else if (key === "note") note = text(cells[0]);
		else if (key === "label" && text(cells[0])) table.setAttribute("label", text(cells[0]));
	});
	table.append(...await Promise.all(rows));
	if (note) table.append(span("footer", note));
	try {
		await load(table);
	} catch (err) {
		console.warn("privacy-table: DSN import failed, continuing with native rendering", err);
	}
	block.replaceChildren(table);
}
export { decorate as default };
