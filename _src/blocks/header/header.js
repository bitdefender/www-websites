import user_default from "../../scripts/user.js";
import { adobeMcAppendVisitorId, target } from "../../scripts/target.js";
import { decorateButtons, decorateIcons, decorateTags, getMetadata } from "../../scripts/lib-franklin.js";
import { decorateBlockWithRegionId, decorateLinkWithLinkTrackingId, getAemFragmentLocale, makeImagePathsAbsolute } from "../../scripts/utils/utils.js";
import { Constants } from "../../scripts/libs/constants.js";
// src/blocks/header/header.js
/**
* @param {string} username
* @param {string} email
* @param {HTMLLIElement} newMegaMenuLoginTab
* updates the mega menu login popup and avatar
*/
var updateMegaMenu = (username, email, newMegaMenuLoginTab) => {
	let firstInitial;
	let secondInitial;
	if (username) {
		const splitUserName = username.split(" ");
		firstInitial = splitUserName[0].charAt(0).toUpperCase();
		secondInitial = splitUserName.length > 1 ? splitUserName[1].charAt(0).toUpperCase() : splitUserName[0].length > 1 ? splitUserName[0].charAt(1).toUpperCase() : "";
	} else {
		const splitEmail = email.split("@")[0].replace(/[^a-zA-Z]+/g, "");
		firstInitial = splitEmail.charAt(0).toUpperCase();
		secondInitial = splitEmail.length > 1 ? splitEmail.charAt(1).toUpperCase() : "";
	}
	const avatar = newMegaMenuLoginTab.querySelector(".mega-menu__right-link");
	avatar.classList.add("mega-menu__login");
	avatar.textContent = `${firstInitial}${secondInitial}`;
	const loginPopup = newMegaMenuLoginTab.querySelector(".mega-menu__second-level-container");
	const loginPopupHeaderLink = loginPopup.querySelector(".mega-menu__column .navigation__header-link");
	const loginPopupLinksThatNeedToChange = loginPopup.querySelectorAll("[data-logged-in-link]");
	if (loginPopupHeaderLink) {
		const greeting = avatar.dataset.loginText;
		const name = username || email;
		loginPopupHeaderLink.textContent = greeting.includes("{NAME}") ? greeting.replaceAll("{NAME}", () => name) : `${greeting}, ${name}`;
	}
	loginPopupLinksThatNeedToChange.forEach(async (loginPopupLink) => {
		loginPopupLink.href = await target.appendVisitorIDsTo(loginPopupLink.dataset.loggedInLink);
	});
	newMegaMenuLoginTab.classList.add("mega-menu__login-container--logged-in");
	const logoutButton = loginPopup.querySelector("[data-logout]");
	logoutButton?.addEventListener("click", async () => {
		logoutButton.disabled = true;
		if (await user_default.logout()) window.location.reload();
		else logoutButton.disabled = false;
	});
};
/**
* @param {Element} root
* run the login logic after the menu is loaded in
*/
var loginFunctionality = async (root = document) => {
	if (getMetadata("login-enabled") !== "true") return;
	try {
		await user_default.login();
		const userData = await user_default.info;
		if (userData) {
			const megaMenuLoginContainer = root.querySelector("li.mega-menu__login-container");
			updateMegaMenu(userData.firstname, userData.email, megaMenuLoginContainer);
		}
	} catch (error) {
		console.warn(error);
	}
};
function createLoginModal() {
	const loginModal = document.querySelector("nav > div:nth-child(4)");
	loginModal.classList.add("login-modal");
	const triangle = document.createElement("div");
	triangle.className = "triangle";
	loginModal.appendChild(triangle);
	const divider = document.createElement("div");
	divider.className = "divider";
	loginModal.appendChild(divider);
}
function handleLoginClick() {
	const loginModal = document.querySelector(".login-modal");
	if (loginModal.classList.contains("show")) loginModal.classList.remove("show");
	else {
		loginModal.style.display = "flex";
		setTimeout(() => {
			loginModal.classList.add("show");
		}, 0);
	}
	document.querySelector(".nav-sections p:last-child").classList.toggle("clicked");
}
function appendUlToP() {
	document.querySelectorAll(".mega-menu-websites > div").forEach((div) => {
		div.querySelectorAll("ul").forEach((ul) => {
			const p = ul.previousElementSibling;
			const span = document.createElement("div");
			Array.from(ul.children).forEach((li) => {
				span.textContent += ` ${li.textContent}`;
				span.textContent = span.textContent.slice(1);
			});
			p.appendChild(span);
			ul.remove();
		});
	});
}
function wrapDivsInMegaMenu() {
	const nav = document.getElementById("nav");
	const divs = Array.from(nav.children).filter((node) => node.tagName.toLowerCase() === "div");
	const navSectionsIndex = divs.findIndex((div) => div.classList.contains("nav-sections"));
	const megaMenuDiv = document.createElement("div");
	megaMenuDiv.className = "mega-menu-websites";
	decorateBlockWithRegionId(megaMenuDiv, "Main Menu|Home Solutions");
	const otherOptionsDiv = document.createElement("div");
	otherOptionsDiv.className = "other-options";
	const bottomLinks = document.createElement("div");
	bottomLinks.className = "bottom-links";
	megaMenuDiv.appendChild(divs[navSectionsIndex + 1].cloneNode(true));
	nav.removeChild(divs[navSectionsIndex + 1]);
	for (let i = navSectionsIndex + 2; i < 8; i += 1) {
		otherOptionsDiv.appendChild(divs[i].cloneNode(true));
		nav.removeChild(divs[i]);
	}
	for (let i = 8; i < divs.length; i += 1) {
		bottomLinks.appendChild(divs[i].cloneNode(true));
		nav.removeChild(divs[i]);
	}
	nav.appendChild(megaMenuDiv);
	megaMenuDiv.appendChild(otherOptionsDiv);
	megaMenuDiv.appendChild(bottomLinks);
	if (otherOptionsDiv.firstElementChild) megaMenuDiv.insertBefore(otherOptionsDiv.firstElementChild, otherOptionsDiv);
	if (bottomLinks.firstElementChild) otherOptionsDiv.appendChild(bottomLinks.firstElementChild);
	const loginModal = document.querySelector(".mega-menu-websites > div:first-child");
	nav.appendChild(loginModal);
}
function addDescriptionToHref() {
	document.querySelectorAll("header .button-container > div").forEach((description) => {
		description.parentNode.querySelector("a").appendChild(description);
	}, this);
}
function removeButtonClasses() {
	const bottomLinks = document.querySelector(".bottom-links");
	const bottomLinksParagraphs = bottomLinks.querySelectorAll("p");
	const bottomLinksSpans = bottomLinks.querySelectorAll("span");
	const bottomLinksLinks = bottomLinks.querySelectorAll("a");
	bottomLinksParagraphs.forEach((paragraph) => {
		paragraph.classList.remove("button-container");
	});
	bottomLinksSpans.forEach((span) => {
		span.classList.remove("button-text");
	});
	bottomLinksLinks.forEach((link) => {
		link.classList.remove("button");
	});
}
function buildMegaMenu() {
	wrapDivsInMegaMenu();
	appendUlToP();
	removeButtonClasses();
	addDescriptionToHref();
}
function renderDesktopHeader(block, nav) {
	const navSections = nav.querySelector(".nav-sections");
	const navBrand = nav.querySelector(".nav-brand");
	const navBrandLinks = nav.querySelectorAll(".nav-brand a");
	if (navSections) {
		decorateBlockWithRegionId(navSections, "Main Menu|General Links");
		document.querySelector(".nav-sections p:last-child")?.addEventListener("click", (e) => {
			e.preventDefault();
			handleLoginClick();
		});
	}
	if (navBrand && navBrandLinks && navBrandLinks.length > 0) {
		decorateBlockWithRegionId(navBrand, "Main Menu|Brands");
		const forHomeLink = Array.from(navBrandLinks)[0];
		if (forHomeLink) forHomeLink.classList.add("active");
	}
	const navWrapper = document.createElement("div");
	navWrapper.className = "nav-wrapper";
	navWrapper.append(nav);
	block.append(navWrapper);
	buildMegaMenu();
	const homeSolutions = document.createElement("p");
	homeSolutions.innerHTML = document.querySelector(".bottom-links > div:last-child > p").innerHTML;
	homeSolutions.classList.add("home-solutions-link-default");
	document.querySelector(".header-wrapper").appendChild(homeSolutions);
	const bottomLinks = document.querySelector(".bottom-links");
	bottomLinks.removeChild(bottomLinks.lastElementChild);
	const megaMenu = document.querySelector(".mega-menu-websites");
	let isOverHomeSolutions = false;
	let isOverMegaMenu = false;
	const showMegaMenu = () => {
		megaMenu.style.display = "flex";
		setTimeout(() => {
			megaMenu.classList.add("mega-menu-websites-show");
		}, 10);
	};
	const hideMegaMenu = () => {
		if (!isOverHomeSolutions && !isOverMegaMenu) {
			megaMenu.classList.remove("mega-menu-websites-show");
			homeSolutions.classList.remove("home-solutions-link-hover");
		}
	};
	homeSolutions.addEventListener("mouseenter", () => {
		isOverHomeSolutions = true;
		showMegaMenu();
		homeSolutions.classList.add("home-solutions-link-hover");
	});
	homeSolutions.addEventListener("mouseleave", () => {
		isOverHomeSolutions = false;
		setTimeout(hideMegaMenu, 0);
	});
	megaMenu.addEventListener("mouseenter", () => {
		isOverMegaMenu = true;
	});
	megaMenu.addEventListener("mouseleave", () => {
		isOverMegaMenu = false;
		hideMegaMenu();
		homeSolutions.classList.remove("home-solutions-link-hover");
	});
	createLoginModal();
}
function handleMenuClick() {
	this.classList.toggle("change");
	const headerWrapper = document.querySelector(".header-wrapper");
	headerWrapper.classList.toggle("expanded");
	document.body.classList.toggle("no-scroll");
	let hasToggled = false;
	const optionsWrapper = document.querySelector(".options-wrapper");
	setTimeout(() => {
		optionsWrapper.classList.toggle("show");
	}, 100);
	window.addEventListener("resize", () => {
		if (window.innerWidth > 1e3 && !hasToggled && headerWrapper.classList.contains("expanded")) {
			headerWrapper.classList.toggle("expanded");
			this.classList.toggle("change");
			optionsWrapper.classList.toggle("show");
			hasToggled = true;
		} else if (window.innerWidth <= 1e3) hasToggled = false;
	});
	const megaMenuFirstChild = document.querySelector(".mega-menu-websites").firstElementChild;
	const otherOptionsChildren = Array.from(document.querySelector(".other-options").children);
	const navDivs = [megaMenuFirstChild].concat(otherOptionsChildren);
	const menuOptions = [];
	for (let i = 0; i < navDivs.length; i += 1) {
		const menuOption = {};
		const div = navDivs[i];
		const h2 = div.querySelector("h2");
		if (h2) {
			menuOption.title = h2.childNodes[0].textContent.trim();
			const links = div.querySelectorAll("a:not(h2 a)");
			if (links.length > 0) {
				menuOption.subMenu = [];
				links.forEach((link) => {
					const submenuItem = {};
					const cloneLink = link.cloneNode(true);
					submenuItem.name = cloneLink.textContent;
					submenuItem.url = cloneLink.href;
					submenuItem.updatedLinkHTML = cloneLink.outerHTML;
					menuOption.subMenu.push(submenuItem);
				});
			}
			menuOptions.push(menuOption);
		} else div.parentNode.removeChild(div);
	}
	let originalMenuHTML;
	function generateSubMenu(option) {
		return `<div class='sub-menu-title' data-option='${option.title}'>${option.title}</div>${option.subMenu.map((subMenuItem) => `<a href='${subMenuItem.url}'>${subMenuItem.updatedLinkHTML}</a>`).join("")}`;
	}
	const menuOptionsHTML = menuOptions.map((option) => `<div class='menu-option' data-option='${option.title}'>${option.title}</div>`).join("");
	originalMenuHTML = menuOptionsHTML;
	optionsWrapper.innerHTML = menuOptionsHTML;
	function handleMenuOptionClick() {
		const optionTitle = this.dataset.option;
		const selectedOption = menuOptions.find((opt) => opt.title === optionTitle);
		optionsWrapper.innerHTML = generateSubMenu(selectedOption);
		const subMenuTitle = document.querySelector(".sub-menu-title");
		if (subMenuTitle) subMenuTitle.addEventListener("click", handleSubMenuTitleClick);
		const optionWrapperShow = document.querySelector(".options-wrapper.show");
		optionWrapperShow.style.height = "auto";
		optionWrapperShow.querySelectorAll("div:not(.sub-menu-title)").forEach((div) => {
			div.parentNode.removeChild(div);
		});
	}
	function attachMenuOptionClickEvents() {
		document.querySelectorAll(".menu-option").forEach((menuOption) => {
			menuOption.addEventListener("click", handleMenuOptionClick);
		});
		const optionWrapperShow = document.querySelector(".options-wrapper.show");
		if (optionWrapperShow) optionWrapperShow.style.height = "100vh";
	}
	function handleSubMenuTitleClick() {
		optionsWrapper.innerHTML = originalMenuHTML;
		attachMenuOptionClickEvents();
	}
	attachMenuOptionClickEvents();
}
function renderMobileHeader(nav) {
	const headerBlock = document.querySelector(".header.block");
	const navWrapper = document.createElement("div");
	navWrapper.className = "nav-wrapper";
	navWrapper.append(nav);
	const wrapperDiv = document.createElement("div");
	wrapperDiv.classList.add("menu-wrapper");
	wrapperDiv.addEventListener("click", handleMenuClick);
	for (let i = 0; i < 3; i += 1) {
		const barSpan = document.createElement("span");
		barSpan.classList.add("menu-bar");
		wrapperDiv.appendChild(barSpan);
	}
	const optionsWrapper = document.createElement("div");
	optionsWrapper.className = "options-wrapper";
	headerBlock.appendChild(nav);
	headerBlock.appendChild(wrapperDiv);
	headerBlock.appendChild(optionsWrapper);
}
async function runDefaultHeaderLogic(block) {
	const hero = document.querySelector(".hero");
	if (hero && hero.classList.contains("black-background")) document.querySelector("header").classList.add("black-background");
	const headerBlock = document.querySelector(".header.block");
	headerBlock.removeChild(headerBlock.firstElementChild);
	const navPath = getMetadata("nav") || "/nav";
	const resp = await fetch(`${navPath}.plain.html`);
	if (resp.ok) {
		const html = await resp.text();
		if (html.includes("aem-banner")) {
			const aemFetchDomain = getAemFragmentLocale();
			let aemMenuFetchPath = `${Constants.PUBLIC_URL_ORIGIN}/content/experience-fragments/bitdefender/language_master/${aemFetchDomain}/header-navigation/mega-menu/master/jcr:content/root.html`;
			const navMbox = await target.getOffers({ mboxNames: "menu-mbox" });
			if (navMbox?.offer) {
				const offerPath = navMbox.offer.split(".")[0];
				aemMenuFetchPath = `${Constants.PUBLIC_URL_ORIGIN}${offerPath}/jcr:content/root.html`;
			}
			const aemHeaderFetch = await fetch(aemMenuFetchPath);
			if (!aemHeaderFetch.ok) return;
			const aemHeaderHtml = await aemHeaderFetch.text();
			const nav = document.createElement("div");
			const shadowRoot = nav.attachShadow({ mode: "open" });
			const contentDiv = document.createElement("div");
			contentDiv.style.display = "none";
			const template = document.createElement("template");
			template.innerHTML = aemHeaderHtml;
			makeImagePathsAbsolute(template.content);
			contentDiv.append(template.content);
			const loadedLinks = [];
			contentDiv.querySelectorAll("link").forEach((linkElement) => {
				linkElement.href = `${Constants.PUBLIC_URL_ORIGIN}${linkElement.getAttribute("href")}`;
				loadedLinks.push(new Promise((resolve, reject) => {
					linkElement.onload = () => {
						resolve();
					};
					linkElement.onerror = () => {
						reject();
					};
				}));
			});
			["languageBanner", "megaMenu"].forEach((aemComponentName) => {
				window.addEventListener(aemComponentName, () => {
					window[aemComponentName](shadowRoot);
				});
			});
			contentDiv.querySelectorAll("script").forEach((script) => {
				if (script.getAttribute("src")) {
					if (["dependencies"].some((key) => script.src.includes(key))) return;
					const newScript = document.createElement("script");
					newScript.src = `${Constants.PUBLIC_URL_ORIGIN}${script.getAttribute("src")}`;
					newScript.defer = true;
					contentDiv.appendChild(newScript);
				}
			});
			shadowRoot.appendChild(contentDiv);
			new MutationObserver(() => {
				document.body.classList.toggle("mega-menu-open", !!shadowRoot.querySelector(".mega-menu--active"));
			}).observe(shadowRoot, {
				subtree: true,
				attributes: true,
				attributeFilter: ["class"]
			});
			shadowRoot.addEventListener("click", (e) => {
				if (e.target.closest("button.language-banner__decline-button")) document.body.classList.remove("with-language-bar");
			});
			const body = document.querySelector("body");
			body.style.maxWidth = "initial";
			const header = document.querySelector("header");
			if (header) header.remove();
			document.querySelector("body").prepend(nav);
			await Promise.allSettled(loadedLinks);
			contentDiv.style.display = "block";
			nav.classList.add("header-with-language-banner");
			adobeMcAppendVisitorId(shadowRoot);
			await loginFunctionality(shadowRoot);
			return;
		}
		const nav = document.createElement("nav");
		nav.id = "nav";
		nav.innerHTML = html;
		["brand", "sections"].forEach((c, i) => {
			const section = nav.children[i];
			if (section) section.classList.add(`nav-${c}`);
		});
		decorateButtons(nav);
		renderMobileHeader(nav);
		renderDesktopHeader(block, nav);
		decorateIcons(nav);
		decorateTags(nav);
		const bottomLinks = document.querySelector(".bottom-links");
		const header = document.querySelector("header");
		const thirdChild = bottomLinks.children[2];
		bottomLinks.removeChild(thirdChild);
		thirdChild.classList.add("logo");
		const container = document.createElement("div");
		container.classList.add("logo-container");
		decorateBlockWithRegionId(container, "Main Menu|Logo Container");
		container.appendChild(thirdChild);
		if (header.querySelector("p.home-solutions-link-default")) container.appendChild(header.querySelector("p.home-solutions-link-default"));
		decorateIcons(container);
		header.appendChild(container);
	}
	const logoLink = document.querySelector(".logo a");
	logoLink.setAttribute("aria-label", "Logo");
	decorateLinkWithLinkTrackingId(logoLink, "Bitdefender Logo");
	const secondSpan = document.querySelector(".header-wrapper > div > p span:nth-child(2)");
	if (secondSpan) secondSpan.parentNode.removeChild(secondSpan);
	const desktop = window.matchMedia("(min-width: 992px)");
	window.addEventListener("scroll", () => {
		if (desktop.matches && window.scrollY > 0) document.querySelector(".login-modal")?.classList.remove("show");
	});
}
async function runLandingPageHeaderLogic(block) {
	const navPath = getMetadata("nav") || "/nav";
	const html = await (await fetch(`${navPath}.plain.html`)).text();
	block.classList.add("lp-header", "py-3", "default-content-wrapper");
	const headerWrapper = block.closest("header");
	headerWrapper.id = "header-ferrari";
	headerWrapper.classList.add("header-spurs", "dark");
	block.innerHTML = html;
	const lpHeader = block.closest(".lp-header");
	lpHeader.addEventListener("click", () => {
		lpHeader.classList.toggle("active", !lpHeader.classList.contains("active"));
	});
}
async function runQuizPageHeaderLogic(block) {
	const navPath = getMetadata("nav") || "/nav";
	const html = await (await fetch(`${navPath}.plain.html`)).text();
	block.classList.add("quiz", "py-3", "default-content-wrapper");
	block.innerHTML = html;
	decorateIcons(block);
}
/**
* applies header factory based on header variation
* @param {String} headerMetadata The header variation: landingpage' or none
* @param {Element} header The header element
*/
function applyHeaderFactorySetup(headerMetadata, header) {
	switch (headerMetadata) {
		case "landingpage":
			runLandingPageHeaderLogic(header);
			break;
		case "quiz":
			runQuizPageHeaderLogic(header);
			break;
		case "hidden": break;
		default: runDefaultHeaderLogic(header);
	}
}
async function decorate(block) {
	const headerMetadata = getMetadata("header-type");
	block.parentNode.classList.add(headerMetadata || "default");
	applyHeaderFactorySetup(headerMetadata, block);
}
export { decorate as default };
