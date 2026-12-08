import { liftSectionHeader, wrapSectionInDsSection } from "../../scripts/utils/utils.js";
import { load } from "../../vendor/repobit/dex-system-design/loader.js";
// src/blocks/channel-map/channel-map.js
var text = (el) => el?.textContent.replace(/\s+/g, " ").trim() || "";
var span = (slot, value) => {
	const el = document.createElement("span");
	el.slot = slot;
	el.textContent = value;
	return el;
};
/** The site icon an authored :icon: names, for the channel's chip. */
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
var buildItem = ([iconCell, titleCell, detailCell], target = false) => {
	const item = document.createElement("bd-channel-map-item");
	if (target) item.toggleAttribute("target", true);
	const icon = target ? null : toIcon(iconCell);
	if (icon) item.append(icon);
	if (text(titleCell)) item.append(span("title", text(titleCell)));
	if (text(detailCell)) item.append(document.createTextNode(text(detailCell)));
	return item;
};
async function decorate(block) {
	wrapSectionInDsSection(block);
	await liftSectionHeader(block);
	const map = document.createElement("bd-channel-map");
	map.setAttribute("pause-label", "Pause animation");
	map.setAttribute("play-label", "Play animation");
	[...block.children].forEach((row) => {
		const [keyCell, ...cells] = row.children;
		const key = text(keyCell).toLowerCase();
		if (key === "label" || key === "caption") {
			map.setAttribute("label", text(cells[0]));
			map.append(span("caption", text(cells[0])));
		} else if (key === "you") map.append(buildItem(cells, true));
		else if (key === "channel") map.append(buildItem(cells));
		else if (key === "motion") {
			if (text(cells[0])) map.setAttribute("pause-label", text(cells[0]));
			if (text(cells[1])) map.setAttribute("play-label", text(cells[1]));
		}
	});
	try {
		await load(map);
	} catch (err) {
		console.warn("channel-map: DSN import failed, keeping the authored content", err);
		return;
	}
	block.replaceChildren(map);
}
export { decorate as default };
