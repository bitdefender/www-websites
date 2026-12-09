import { getSectionContent, liftSectionHeader, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/stat-cards/stat-cards.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
/** A tile's words: a span in one of bd-stat's slots, keeping the authored bold. */
var slotted = (slot, cell) => {
	const span = document.createElement("span");
	span.slot = slot;
	const source = cell.querySelector("p") ? [...cell.querySelectorAll("p")] : [cell];
	span.append(...source.flatMap((p, i) => [...i ? [document.createTextNode(" ")] : [], ...p.childNodes]));
	return span;
};
var fanStages = (cell) => {
	const match = text(cell).match(/^fan\s*:\s*(.+)$/i);
	return match ? match[1] : "";
};
var originIcon = (cell) => {
	const authored = [...cell.querySelector(".icon")?.classList || []].find((name) => name.startsWith("icon-"))?.slice(5);
	const icon = document.createElement("bd-icon");
	icon.slot = "icon";
	icon.setAttribute("name", authored || "attacker");
	icon.setAttribute("size", "sm");
	return icon;
};
/** A row with copy in its first cell only: the footnote under the figures. */
var isFootnote = (row) => [...row.children].slice(1).every((cell) => !text(cell));
var buildStat = (row, variant) => {
	const [valueCell, captionCell, chartCell] = row.children;
	const stat = document.createElement("bd-stat");
	stat.setAttribute("variant", variant);
	if (variant === "info") stat.setAttribute("appearance", "card");
	const value = document.createElement("span");
	value.slot = "value";
	value.textContent = text(valueCell);
	stat.append(value);
	const stages = chartCell && fanStages(chartCell);
	if (stages) {
		const chart = document.createElement("bd-fan-chart");
		chart.slot = "media";
		chart.setAttribute("stages", stages);
		chart.append(originIcon(chartCell));
		stat.append(chart);
	}
	if (captionCell && text(captionCell)) stat.append(slotted("caption", captionCell));
	return stat;
};
var buildFootnote = (row) => {
	const note = document.createElement("bd-p");
	note.setAttribute("appearance", "xsmall");
	note.setAttribute("color", "muted");
	note.append(...(row.querySelector("p") || row.firstElementChild).childNodes);
	return note;
};
/** The info figures: three across the column from md, the footnote under them. */
var buildInfo = (block) => {
	const layout = document.createElement("div");
	layout.className = "stat-cards-info ds-page-column";
	const figures = document.createElement("bd-grid");
	[
		"cols",
		"cols-sm",
		"cols-md",
		"cols-lg"
	].forEach((name, i) => figures.setAttribute(name, [
		"1",
		"1",
		"3",
		"3"
	][i]));
	figures.setAttribute("gap", "lg");
	const notes = [];
	[...block.children].forEach((row) => {
		if (isFootnote(row)) notes.push(buildFootnote(row));
		else figures.append(buildStat(row, "info"));
	});
	layout.append(figures, ...notes);
	return layout;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const header = await liftSectionHeader(block);
	const section = block.closest(".section");
	const copy = getSectionContent(section)?.querySelector(":scope > .default-content-wrapper");
	if (block.classList.contains("info")) {
		const layout = buildInfo(block);
		try {
			await load([layout, header].filter(Boolean));
		} catch (err) {
			console.warn("stat-cards: DSN import failed, keeping the authored content", err);
			return;
		}
		block.replaceChildren(layout);
		return;
	}
	const layout = document.createElement("bd-grid");
	[
		"cols",
		"cols-sm",
		"cols-md",
		"cols-lg"
	].forEach((name, i) => layout.setAttribute(name, [
		"1",
		"1",
		"1",
		"2"
	][i]));
	layout.setAttribute("gap", "lg");
	layout.className = "stat-cards-column ds-page-column";
	const start = document.createElement("div");
	start.className = "stat-cards-copy";
	if (copy && (header || copy.textContent.trim())) {
		[...copy.children].forEach((el) => {
			if (el.matches("p") && !el.closest("bd-section-header")) {
				const p = document.createElement("bd-p");
				p.append(...el.childNodes);
				el.replaceWith(p);
			}
		});
		start.append(...copy.childNodes);
		copy.remove();
	}
	const end = document.createElement("div");
	end.className = "stat-cards-figures";
	[...block.children].forEach((row) => {
		end.append(isFootnote(row) ? buildFootnote(row) : buildStat(row, "warning"));
	});
	if (start.childNodes.length) layout.append(start);
	layout.append(end);
	try {
		await load(layout);
	} catch (err) {
		console.warn("stat-cards: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(layout);
}
export { decorate as default };
