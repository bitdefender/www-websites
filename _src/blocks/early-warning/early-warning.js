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
	const showcase = document.createElement("bd-showcase");
	showcase.setAttribute("background", "dark");
	if (section?.dataset.theme === "dark") delete section.dataset.theme;
	if (header) {
		const wrapper = header.parentElement;
		if (header.id) showcase.id = header.id;
		showcase.append(header);
		if (wrapper?.matches(".default-content-wrapper") && !wrapper.children.length) wrapper.remove();
	}
	const points = document.createElement("bd-grid");
	[
		"cols",
		"cols-md",
		"cols-lg"
	].forEach((name) => points.setAttribute(name, "1"));
	points.setAttribute("gap", "sm");
	const notice = document.createElement("bd-early-warning");
	notice.slot = "media";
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
		} else if (key === "caption" && a) notice.append(span("caption", a));
		else if (key === "motion") motion = [a || motion[0], b || motion[1]];
		else if (key === "picture") {
			const img = cells[0]?.querySelector("picture img, img");
			if (img) {
				backdrop = document.createElement("bd-img");
				setImageSources(img, backdrop);
				backdrop.setAttribute("alt", "");
				backdrop.setAttribute("loading", "lazy");
			}
		}
	});
	if (points.children.length) showcase.append(points);
	showcase.append(notice);
	if (!backdrop) {
		backdrop = document.createElement("bd-omni-globe");
		backdrop.setAttribute("layout", "backdrop");
		backdrop.setAttribute("pause-label", motion[0]);
		backdrop.setAttribute("play-label", motion[1]);
	}
	backdrop.slot = "backdrop";
	showcase.append(backdrop);
	try {
		await load(showcase);
	} catch (err) {
		console.warn("early-warning: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(showcase);
}
export { decorate as default };
