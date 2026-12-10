import { wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/attack-pattern/attack-pattern.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var span = (slot, value) => {
	const el = document.createElement("span");
	el.slot = slot;
	el.textContent = value;
	return el;
};
var hoursOf = (cell, words) => {
	const n = Number.parseFloat((cell || words || "").replace(",", ".").match(/\d+(\.\d+)?/)?.[0]);
	return Number.isFinite(n) && n > 0 ? n : 0;
};
var buildStep = ([eyebrow, title, description], next = false) => {
	const step = document.createElement("bd-attack-pattern-step");
	if (next) step.toggleAttribute("next", true);
	if (eyebrow) step.append(span("eyebrow", eyebrow));
	if (title) {
		const heading = document.createElement("bd-h");
		heading.slot = "title";
		heading.setAttribute("as", "h3");
		heading.textContent = title;
		step.append(heading);
	}
	if (description) step.append(document.createTextNode(description));
	return step;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const timeline = block.closest(".section")?.classList.contains("timeline") || block.classList.contains("timeline");
	const pattern = document.createElement("bd-attack-pattern");
	if (timeline) {
		pattern.setAttribute("appearance", "timeline");
		pattern.setAttribute("pause-label", "Pause animation");
		pattern.setAttribute("play-label", "Play animation");
	}
	const steps = [];
	let caption = "";
	const links = [];
	const extras = [];
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		const values = cells.map(text);
		if (key === "step" || key === "next") {
			const step = buildStep(values, key === "next");
			steps.push(step);
			pattern.append(step);
		} else if (key === "window" && steps.length && values[0]) {
			const step = steps[steps.length - 1];
			step.append(span("label", values[0]));
			const hours = hoursOf(values[1], values[0]);
			if (hours) step.setAttribute("hours", String(hours));
		} else if (key === "link") links.push(values);
		else if (key === "caption") [caption] = values;
		else if (key === "hours") {
			if (values[0]) extras.push(span("axis", values[0]));
			if (values[1]) extras.push(span("hour", values[1]));
		} else if (key === "total" && values[0]) extras.push(span("total", values[0]));
		else if (key === "label" && values[0]) pattern.setAttribute("label", values[0]);
		else if (key === "motion") {
			if (values[0]) pattern.setAttribute("pause-label", values[0]);
			if (values[1]) pattern.setAttribute("play-label", values[1]);
		}
	});
	links.forEach(([range, words]) => {
		const step = steps[Number.parseInt(range, 10) - 1];
		if (step && words) step.append(span("hint", words));
	});
	pattern.append(...extras);
	if (caption) pattern.append(span("caption", caption));
	try {
		await load(pattern);
	} catch (err) {
		console.warn("attack-pattern: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(pattern);
}
export { decorate as default };
