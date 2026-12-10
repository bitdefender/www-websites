import { liftSectionHeader, setImageSources, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/early-warning/early-warning.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var span = (slot, value) => {
	const el = document.createElement("span");
	el.slot = slot;
	el.textContent = value;
	return el;
};
var toIcon = (cell) => {
	const icon = cell?.querySelector("span.icon");
	const name = icon && [...icon.classList].find((c) => c.startsWith("icon-"))?.slice(5);
	if (!name) return null;
	const img = document.createElement("bd-img");
	img.slot = "icon";
	img.setAttribute("src", `/common/icons/${name}.svg`);
	img.setAttribute("alt", "");
	return img;
};
var appMark = () => {
	const img = document.createElement("bd-img");
	img.slot = "icon";
	img.setAttribute("src", "/_src/icons/bitdefender-app.svg");
	img.setAttribute("alt", "");
	return img;
};
var toPoint = (cell) => {
	const point = document.createElement("bd-p");
	point.setAttribute("appearance", "large");
	const source = cell.querySelector("p") || cell;
	point.append(...source.childNodes);
	return point;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	const header = await liftSectionHeader(block);
	const section = block.closest(".section");
	const notice = document.createElement("bd-early-warning");
	const points = document.createElement("div");
	points.className = "early-warning-points";
	let caption = "";
	let backdrop = null;
	let fields = 0;
	let motion = ["Pause animation", "Play animation"];
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		const [a, b] = cells.map(text);
		if (key === "point" && cells[0]) points.append(toPoint(cells[0]));
		else if (key === "notice") {
			notice.append(toIcon(cells[2]) || toIcon(cells[0]) || appMark());
			if (a) notice.append(span("eyebrow", a));
			if (b) notice.append(span("end", b));
		} else if (key === "title") {
			const title = document.createElement("bd-h");
			title.slot = "title";
			title.setAttribute("as", "h3");
			title.textContent = a;
			notice.append(title);
		} else if (key === "field") {
			const item = document.createElement("bd-early-warning-item");
			if (fields === 0) item.toggleAttribute("lead", true);
			fields += 1;
			if (a) item.append(span("label", a));
			if (b) item.append(document.createTextNode(b));
			notice.append(item);
		} else if (key === "caption") caption = a;
		else if (key === "motion") motion = [a || motion[0], b || motion[1]];
		else if (key === "picture") {
			const img = cells[0]?.querySelector("picture img, img");
			if (img) {
				backdrop = document.createElement("bd-img");
				setImageSources(img, backdrop);
				backdrop.setAttribute("alt", "");
				backdrop.setAttribute("loading", "lazy");
				backdrop.className = "early-warning-backdrop";
			}
		}
	});
	const copy = document.createElement("div");
	copy.className = "early-warning-copy";
	if (header) {
		const wrapper = header.parentElement;
		copy.append(header);
		if (wrapper?.matches(".default-content-wrapper") && !wrapper.children.length) wrapper.remove();
	}
	if (points.children.length) copy.append(points);
	const example = document.createElement("figure");
	example.className = "early-warning-example";
	example.append(notice);
	if (caption) {
		const figcaption = document.createElement("figcaption");
		const line = document.createElement("bd-p");
		line.setAttribute("appearance", "small");
		line.textContent = caption;
		figcaption.append(line);
		example.append(figcaption);
	}
	const band = document.createElement("div");
	band.className = "early-warning-band";
	band.dataset.theme = "dark";
	if (section?.dataset.theme === "dark") delete section.dataset.theme;
	if (backdrop) band.append(backdrop);
	else {
		const globe = document.createElement("bd-omni-globe");
		globe.setAttribute("layout", "backdrop");
		globe.setAttribute("pause-label", motion[0]);
		globe.setAttribute("play-label", motion[1]);
		band.append(globe);
	}
	band.append(copy, example);
	const column = document.createElement("div");
	column.className = "ds-page-column";
	column.append(band);
	try {
		await load(column);
	} catch (err) {
		console.warn("early-warning: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(column);
}
export { decorate as default };
