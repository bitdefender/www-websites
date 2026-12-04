import { getSectionContent, liftSectionHeader, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/review/review.js
var isBoldOnly = (p) => {
	const bold = [...p.querySelectorAll("strong, b")].map((b) => b.textContent).join("").trim();
	return !!bold && bold === p.textContent.trim();
};
var buildReview = (cell, neutral) => {
	const all = [...cell.querySelectorAll("p")].filter((p) => !p.querySelector("[class*=\"icon-\"]") && p.textContent.trim());
	const heading = cell.querySelector("h1, h2, h3, h4, h5, h6");
	const boldSource = heading ? null : all.slice(1).find(isBoldOnly);
	const paragraphs = all.filter((p) => p !== boldSource);
	const [quoteP, dateP] = [paragraphs[0], paragraphs[paragraphs.length - 1]];
	const source = heading || boldSource;
	if (!quoteP) return null;
	const review = document.createElement("bd-review");
	if (neutral) review.setAttribute("background", "container");
	const quote = document.createElement("span");
	quote.innerHTML = quoteP.innerHTML;
	review.append(quote);
	if (source) {
		const sourceEl = document.createElement("span");
		sourceEl.setAttribute("slot", "caption");
		sourceEl.textContent = source.textContent.trim();
		review.append(sourceEl);
	}
	if (dateP && dateP !== quoteP) {
		const dateEl = document.createElement("span");
		dateEl.setAttribute("slot", "date");
		dateEl.textContent = dateP.textContent.trim();
		review.append(dateEl);
	}
	return review;
};
var MARQUEE_LABEL = "Customer reviews";
var buildMarquee = async (block) => {
	const header = liftSectionHeader(block, { defaultLayout: "centered" });
	const neutral = block.classList.contains("neutral");
	const marquee = document.createElement("bd-logo-marquee");
	marquee.setAttribute("label", MARQUEE_LABEL);
	marquee.toggleAttribute("without-pause-button", true);
	marquee.setAttribute("gap", "24");
	marquee.setAttribute("duration", "60");
	marquee.append(...[...block.querySelectorAll(":scope > div > div")].map((cell) => buildReview(cell, neutral)).filter(Boolean));
	try {
		await load(marquee);
	} catch (err) {
		console.warn("review: DSN import failed, continuing with native rendering", err);
		await header;
		return;
	}
	block.replaceChildren(marquee);
	await header;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	if (block.classList.contains("marquee")) {
		await buildMarquee(block);
		return;
	}
	const section = block.closest(".section");
	const wrapper = getSectionContent(section)?.querySelector(":scope > .default-content-wrapper");
	const heading = wrapper?.querySelector("h1, h2, h3, h4, h5, h6");
	const title = heading?.textContent.trim() || "";
	const neutral = block.classList.contains("neutral");
	const reviewGrid = document.createElement("bd-review-grid");
	if (title) {
		const titleEl = document.createElement("bd-h");
		titleEl.setAttribute("slot", "title");
		titleEl.setAttribute("as", "h2");
		titleEl.textContent = title;
		reviewGrid.append(titleEl);
	}
	[...block.querySelectorAll(":scope > div > div")].forEach((cell) => {
		const review = buildReview(cell, neutral);
		if (review) reviewGrid.append(review);
	});
	try {
		await load(reviewGrid);
	} catch (err) {
		console.warn("review: DSN import failed, continuing with native rendering", err);
	}
	block.replaceChildren(reviewGrid);
	if (title) {
		heading.remove();
		if (!wrapper.textContent.trim()) wrapper.remove();
	}
}
export { decorate as default };
