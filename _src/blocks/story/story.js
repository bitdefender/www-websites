import { liftSectionHeader, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/story/story.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var toButton = (a, dark) => {
	const button = document.createElement("bd-button");
	button.slot = "actions";
	const strong = a.closest("strong, b");
	button.setAttribute("appearance", strong ? "accent" : dark ? "outline-white" : "tertiary");
	button.setAttribute("href", a.getAttribute("href") || "");
	if (a.target) button.setAttribute("target", a.target);
	button.textContent = text(a);
	return button;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const header = liftSectionHeader(block, { defaultLayout: "centered" });
	const dark = block.closest("[data-theme=\"dark\"]") !== null;
	const story = document.createElement("bd-story");
	const img = block.querySelector("picture")?.querySelector("img");
	if (img) {
		const media = document.createElement("bd-img");
		media.slot = "media";
		media.setAttribute("src", img.currentSrc || img.src);
		media.setAttribute("alt", img.alt || "");
		["width", "height"].forEach((name) => img.getAttribute(name) && media.setAttribute(name, img.getAttribute(name)));
		media.setAttribute("loading", "lazy");
		story.append(media);
	}
	const heading = block.querySelector("h1, h2, h3, h4, h5, h6");
	if (heading) {
		const title = document.createElement("bd-h");
		title.slot = "title";
		title.setAttribute("as", heading.tagName.toLowerCase());
		title.textContent = text(heading);
		if (heading.id) story.id = heading.id;
		story.append(title);
	}
	const copy = [...block.querySelectorAll("p")].find((p) => !p.querySelector("a, picture") && text(p));
	if (copy) {
		const description = document.createElement("bd-p");
		description.slot = "description";
		description.append(...copy.childNodes);
		story.append(description);
	}
	block.querySelectorAll("a").forEach((a) => story.append(toButton(a, dark)));
	try {
		await load(story);
	} catch (err) {
		console.warn("story: DSN import failed, keeping the authored content", err);
		await header;
		return;
	}
	block.replaceChildren(story);
	await header;
}
export { decorate as default };
