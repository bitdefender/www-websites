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
	const pattern = document.createElement("bd-attack-pattern");
	const steps = [];
	let caption = "";
	const links = [];
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		const values = cells.map(text);
		if (key === "step" || key === "next") {
			const step = buildStep(values, key === "next");
			steps.push(step);
			pattern.append(step);
		} else if (key === "window" && steps.length && values[0]) steps[steps.length - 1].append(span("label", values[0]));
		else if (key === "link") links.push(values);
		else if (key === "caption") [caption] = values;
	});
	links.forEach(([range, words]) => {
		const step = steps[Number.parseInt(range, 10) - 1];
		if (step && words) step.append(span("hint", words));
	});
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
