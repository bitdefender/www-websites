import user from "../user.js";
import page from "../page.js";
import { PageLoadStartedEvent, UserDetectedEvent, ButtonClickEvent, PageErrorEvent, AdobeDataLayerService, ProductLoadedEvent } from "@repobit/dex-data-layer";
import { getUserVisitorId } from "@repobit/dex-utils";
import {
  getExperimentDetails,
  generatePageLoadStartedName,
  getProductFinding,
} from '../utils/utils.js';
import { getTargetExperimentDetails } from "../target.js";

export class FranklinProductsLoadedEvent extends ProductLoadedEvent {
  getOptionInfo(option) {
    return {
      ID: option.getAvangateId(),
      name: option.getName(),
      devices: option.getId() === 'psm' ? 10 : option.getDevices(), //DEPRECATED content - please remove after Vlaicu implementation
      subscription: option.getSubscription("months"),
      version: option.getSubscription("months") === 1 ? "monthly" : "yearly",
      basePrice: option.getPrice("value"),
      discountValue: option.getDiscount("value"),
      discountRate: option.getDiscount("percentage"),
      currency: option.getCurrency(),
      grossPrice: option.getDiscountedPrice("value") || option.getPrice("value"),
      discountCoupon: option.getCampaignType()
        ? `${option.getCampaignType()}|${option.getPromotion()}`
        : (option.getPromotion() || '')
    };
  }
};

/**
 * Products sold per member, keyed by product alias (as authored, e.g. soho_new).
 * The store option holds the number of members, but tracking expects the number of devices.
 */
const DEVICES_PER_MEMBER_MAPPING = {
  soho_new: 2,
  soho_new_m: 2,
};

/**
 * Product loaded event for the dex-store-elements options
 */
export class StoreProductLoadedEvent extends ProductLoadedEvent {
  getOptionInfo(option) {
    const optionInfo = super.getOptionInfo(option);
    const devicesPerMember = DEVICES_PER_MEMBER_MAPPING[option.getProduct().getAlias()];
    if (devicesPerMember) {
      optionInfo.devices = option.getDevices() * devicesPerMember;
    }

    return optionInfo;
  }
};

/**
 * Page Error Handling
 */
const pageErrorHandling = () => {
  const isErrorPage = window.errorCode === '404';
  if (isErrorPage) {
    AdobeDataLayerService.push(new PageErrorEvent());
  }
}

/**
 * Add click events to the data layer after page redirect
 */
const checkClickEventAfterRedirect = () => {
  if (localStorage.getItem("clickEvent") !== null) {
    const clickEvent = JSON.parse(localStorage.getItem("clickEvent"));

    if (clickEvent?.clickEvent) {
      AdobeDataLayerService.push(new ButtonClickEvent(clickEvent.clickEvent, { productId: clickEvent.productId }));
    }

    localStorage.removeItem("clickEvent");
  }
}


/**
 * Add form events to the data layer after page redirect
 */
const checkFormCompletedEventAfterRedirect = () => {
  const storedData = localStorage.getItem("formCompletedEvent");

  if (storedData) {
    const formCompletedEvent = JSON.parse(storedData);

    if (formCompletedEvent?.event && formCompletedEvent?.user) {
      AdobeDataLayerService.push({
        event: formCompletedEvent.event,
        user: {
          form: formCompletedEvent.user.form,
          formFields: formCompletedEvent.user.formFields,
        },
      });
    }

    localStorage.removeItem("formCompletedEvent");
  }
};

/**
 * Add entry for free products
 */
const getFreeProductsEvents = () => {
  const currentPage = page.name;
  if (currentPage === 'free-antivirus') {
    // on Free Antivirus page we should add Free Antivirus as the main product
    AdobeDataLayerService.push(new ProductLoadedEvent({
      ID: '8430',
    }, 'info'));
  }
}

/**
 * push the pageLoadStartedEvent
 * and send data to CDP
 */
const resolvePageLoadStartedEvent = async () => {
  // Cloudflare's bot classification for trafficClassification: the worker's cookies,
  // or its /botmv call, started now so it runs alongside the awaits below
  const botManagement = user.botManagement;

  // push the pageLoadStartedEvent to the Adobe Data Layer
  AdobeDataLayerService.push(new PageLoadStartedEvent(
    page,
    {
      experimentDetails: (await getTargetExperimentDetails()) ?? getExperimentDetails(),
      geoRegion: await user.country,
      name: generatePageLoadStartedName(),
      serverName: 'hlx.live', // indicator for AEM Success Edge
    },
    {
      internalPromotionID: page.getParamValue('icid') || '',
      trackingID: page.getParamValue('cid') || '',
    },
    await botManagement,
  ));
};

/**
 * push the userDetectedEvent to the Data Layer
 */
const resolveUserDetectedEvent = async () => {
  AdobeDataLayerService.push(new UserDetectedEvent(
    page,
    {
      ID: await user.fingerprint,
      productFinding: getProductFinding(),
      // TODO: uncomment this after consent is given
      // visitorID: await getUserVisitorId(),
    }
  ));
};

const FILE_DOWNLOAD_PATH = /\.(pdf|docx|xlsx)$/i;

/**
 * The downloaded file's name, when an href points to a pdf, docx or xlsx; otherwise ''.
 * @param {string} href
 */
const downloadedFileName = (href) => {
  try {
    const { pathname } = new URL(href, window.location.href);
    return FILE_DOWNLOAD_PATH.test(pathname) ? pathname.substring(pathname.lastIndexOf('/') + 1) : '';
  } catch {
    return '';
  }
};

/**
 * for file download links, push a special buttonClick event
 *
 * One listener on the document, which reads the clicked link from the event's composed path:
 * it sees the <a> a design-system component renders in its shadow root (bd-link, bd-button,
 * bd-report-promo's cta-href …), and links added after the page loaded (modals, fragments).
 */
export const handleFileDownloadedEvents = () => {
  document.addEventListener('click', (event) => {
    // HTML elements only: an icon's <svg><use href="#…"> sits inside the link it decorates
    const link = event.composedPath()
      .find((node) => node instanceof HTMLElement && node.hasAttribute('href'));
    const filename = link ? downloadedFileName(link.getAttribute('href')) : '';
    if (filename) {
      AdobeDataLayerService.push(new ButtonClickEvent('file downloaded', { asset: filename }));
    }
  });
};

/**
 * Resolve the data layer for widget pages
 */
export const resolveNonProductsDataLayerforWidgets = async () => {
  await resolvePageLoadStartedEvent();
  pageErrorHandling();
  checkClickEventAfterRedirect();
  checkFormCompletedEventAfterRedirect();
  getFreeProductsEvents();
}

/**
 * Resolve the data layer
 */
export const resolveNonProductsDataLayer = async () => {
  await resolvePageLoadStartedEvent();
  pageErrorHandling();
  await resolveUserDetectedEvent();
  checkClickEventAfterRedirect();
  checkFormCompletedEventAfterRedirect();
  getFreeProductsEvents();
}