/**
 * AI Concierge: Adobe's Brand Concierge web agent, introduced by authored audience tabs whose
 * chips ask it a ready-made question. A section in the page, or - the `floating` variant - a
 * bar at the bottom of the page that expands into the chat.
 *
 * The same design as AEM's brand-concierge component. Named apart from it because the agent
 * styles its own `.brand-concierge-container`, the class EDS would give this block's section.
 *
 * Authored rows: `Key | value` for the texts and settings (see readContent), and one
 * `Tab | label | caption | chips` row per audience. A chip is one list item, `Label: question`,
 * or just the label to ask the label itself.
 */
import page from '../../scripts/page.js';
import { GLOBAL_EVENTS } from '../../scripts/utils/utils.js';
import { toClassName } from '../../scripts/lib-franklin.js';
import stylingConfigurations from './ai-concierge.config.js';

/** Adobe's web agent, loaded only where the block is - and, floating, only once opened. */
const WEB_AGENT_URL = 'https://experience.adobe.net/solutions/experience-platform-brand-concierge-web-agent/static-assets/main.js';

/** The Web SDK instance Launch creates - the agent runs its conversation through it. */
const ALLOY_INSTANCE = 'alloy';
const LAUNCH_TIMEOUT_MS = 15000;

/** The agent keeps a single conversation per page, in the one mount it is given. */
const AGENT_ID = 'ai-concierge-agent';

/** The agent's own classes: its state before the first message, and its two inputs. */
const AGENT_INITIAL_STATE_CLASS = 'initial-state';
const AGENT_HIDDEN_INPUT_CLASS = 'chat-input--hidden';
const AGENT_TEXTAREA_CONTAINER_CLASS = 'input-container--textarea';

const FLOATING_CLASS = 'ai-concierge--floating';
const OPEN_CLASS = 'ai-concierge--open';
const CONVERSATION_STARTED_CLASS = 'ai-concierge--conversation-started';
const EXPANDED_CLASS = 'ai-concierge__card--expanded';
/** On the page while the chat is full screen, so the page behind it does not scroll. */
const SCROLL_LOCK_CLASS = 'ai-concierge-scroll-lock';
const FLOATING_OPEN_PAGE_CLASS = 'ai-concierge-floating-open';

/** Texts the design shows no words for, and the floating bar's when none is authored. */
const LABELS = {
  dialog: 'Bitdefender AI assistant',
  close: 'Close the Bitdefender AI assistant',
  expand: 'Expand conversation',
  collapse: 'Collapse conversation',
  bar: 'What do you want to protect today?',
};

let agentStarted = false;
let blockCount = 0;

const createElement = (tag, className, attributes = {}) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
};

/** A chip: `Label: question`, or just a label, which is then what the agent is asked. */
const readChip = (item) => {
  const text = item.textContent.trim();
  const separator = text.indexOf(':');
  const label = (separator > 0 ? text.slice(0, separator) : text).trim();
  const question = separator > 0 ? text.slice(separator + 1).trim() : '';
  return label ? { label, prompt: question || label } : null;
};

/** `Tab | label | caption | chips` - authors may leave the caption out. */
const readAudience = (cells) => {
  const chipsCell = cells.find((cell) => cell.querySelector('li')) || cells[2];
  const [labelCell, captionCell] = cells;
  const items = chipsCell ? [...chipsCell.querySelectorAll('li, p')] : [];
  const chipItems = items.length ? items : [chipsCell].filter(Boolean);

  return {
    label: labelCell?.textContent.trim() || '',
    caption: captionCell && captionCell !== chipsCell ? captionCell.textContent.trim() : '',
    chips: chipItems.map(readChip).filter(Boolean),
  };
};

/**
 * The authored rows: the settings by key (`Card title` -> `card-title`), with the cell that
 * holds each value, and the audiences in their order.
 */
const readContent = (block) => {
  const settings = {};
  const audiences = [];

  [...block.children].forEach((row) => {
    const [keyCell, ...cells] = row.children;
    const key = toClassName(keyCell?.textContent || '');
    if (!key || !cells.length) return;

    if (key === 'tab') {
      const audience = readAudience(cells);
      if (audience.label) audiences.push(audience);
    } else {
      [settings[key]] = cells;
    }
  });

  return { settings, audiences };
};

/** The privacy notice links the words in {braces} to the policy for the page's locale. */
const buildPrivacyNotice = (title, text) => {
  const notice = stylingConfigurations.behavior.privacyNotice;
  const noticeText = text || notice.text;
  const linkText = noticeText.match(/\{([^}]+)\}/)?.[1];

  return {
    ...notice,
    title: title || notice.title,
    text: noticeText,
    links: linkText ? [{
      text: linkText,
      url: `https://www.bitdefender.com/${page.locale}/site/view/legal-privacy-policy-for-bitdefender-websites`,
    }] : [],
  };
};

/**
 * The exported configuration, with what the author set on top. Every chip's prompt becomes
 * one of the agent's welcome examples (hidden), which the chip clicks to ask.
 */
const buildStylingConfigurations = ({
  placeholder, noticeTitle, noticeText, prompts,
}) => ({
  ...stylingConfigurations,
  behavior: {
    ...stylingConfigurations.behavior,
    privacyNotice: buildPrivacyNotice(noticeTitle, noticeText),
  },
  text: {
    ...stylingConfigurations.text,
    ...(placeholder && { 'input.placeholder': placeholder }),
  },
  arrays: {
    ...stylingConfigurations.arrays,
    ...(prompts.length && {
      'welcome.examples': prompts.map((prompt) => ({ text: prompt, systemPrompt: prompt })),
    }),
  },
});

const loadWebAgent = () => {
  if (window.adobe?.concierge) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = createElement('script', '', { src: WEB_AGENT_URL, async: '' });
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Brand Concierge web agent failed to load'));
    document.head.append(script);
  });
};

/**
 * The Web SDK comes with Launch. Until Launch has loaded, `window.alloy` may only be the queue
 * Target sets up, so the agent waits for Launch (scripts.js announces it).
 */
const waitForWebSdk = () => new Promise((resolve, reject) => {
  const done = () => {
    const alloy = window[ALLOY_INSTANCE];
    if (typeof alloy === 'function') {
      resolve(alloy);
    } else {
      reject(new Error('Adobe Web SDK (alloy) was not found on the page'));
    }
  };

  if (window.ADOBE_MC_EVENT_LOADED) {
    done();
    return;
  }

  const timer = setTimeout(() => reject(new Error('Launch did not load')), LAUNCH_TIMEOUT_MS);
  document.addEventListener(GLOBAL_EVENTS.ADOBE_MC_LOADED, () => {
    clearTimeout(timer);
    done();
  }, { once: true });
});

/**
 * Before the first message the agent always shows a single-line input, and only switches to
 * its (wrapping, growing) textarea once the conversation starts. The textarea shows from the
 * start instead: the agent still submits the input's value, so the textarea's text is copied
 * there - on one line, as an input cannot hold more. Enter goes through the agent's own
 * handler on the textarea.
 */
const showTextareaFromStart = (mount) => {
  const welcomeInput = mount.querySelector('input.chat-input');
  const textarea = mount.querySelector('textarea.chat-input');

  if (!welcomeInput || !textarea || !textarea.disabled) return;

  welcomeInput.classList.add(AGENT_HIDDEN_INPUT_CLASS);
  textarea.classList.remove(AGENT_HIDDEN_INPUT_CLASS);
  textarea.closest('.input-container')?.classList.add(AGENT_TEXTAREA_CONTAINER_CLASS);
  textarea.disabled = false;

  const isConversationActive = () => welcomeInput.classList.contains(AGENT_HIDDEN_INPUT_CLASS)
    && welcomeInput.disabled;

  textarea.addEventListener('input', () => {
    if (isConversationActive()) return;

    welcomeInput.value = textarea.value.replace(/\s*\n\s*/g, ' ');
    welcomeInput.dispatchEvent(new Event('input', { bubbles: true }));
    // Grows with the text up to its max height, then scrolls - as the agent's own does
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > textarea.clientHeight ? 'auto' : 'hidden';
  });

  // While its input is the one in use, the agent sends on any Enter, Shift+Enter too -
  // stopped on the way down, Shift+Enter starts a new line in the textarea
  mount.addEventListener('keypress', (event) => {
    if (event.target === textarea && event.key === 'Enter' && event.shiftKey
      && !isConversationActive()) {
      event.stopPropagation();
    }
  }, true);

  // Sending the first message makes the agent carry on in the textarea, which it
  // empties but leaves at the height of the text that was in it
  const resizeWhenSent = () => setTimeout(() => textarea.dispatchEvent(new Event('input', { bubbles: true })));

  textarea.addEventListener('keypress', (event) => event.key === 'Enter' && resizeWhenSent());
  mount.querySelector('.submit-button')?.addEventListener('click', resizeWhenSent);
};

const startAgent = async (mount, options) => {
  const [alloy] = await Promise.all([waitForWebSdk(), loadWebAgent()]);

  // As in the AEM integration: one Edge event goes out before the agent starts
  await alloy('sendEvent', {});

  await window.adobe.concierge.bootstrap({
    instanceName: ALLOY_INSTANCE,
    stylingConfigurations: buildStylingConfigurations(options),
    selector: `#${mount.id}`,
    stickySession: options.stickySession,
  });

  showTextareaFromStart(mount);
};

/**
 * Asks the agent a question. The agent has no API for it, so it goes through the agent's
 * own example button for that prompt, or failing that, its input.
 */
const ask = (mount, prompt) => {
  const example = [...mount.querySelectorAll('.bc-prompt-pill-button')]
    .find((button) => button.textContent.trim() === prompt);

  if (example) {
    example.click();
    return;
  }

  const input = mount.querySelector('.chat-input:not(:disabled)');
  const submit = mount.querySelector('.submit-button');
  if (!input || !submit) return;

  input.value = prompt;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  submit.click();
};

const buildAudiences = (audiences, id) => {
  const wrapper = createElement('div', 'ai-concierge__audiences');
  const tablist = createElement('div', 'ai-concierge__tabs', { role: 'tablist' });
  wrapper.append(tablist);

  audiences.forEach(({ label, caption, chips }, index) => {
    const tabId = `${id}-tab-${index}`;
    const panelId = `${id}-panel-${index}`;
    const selected = index === 0;

    const tab = createElement('button', 'ai-concierge__tab', {
      type: 'button',
      role: 'tab',
      id: tabId,
      'aria-controls': panelId,
      'aria-selected': String(selected),
      tabindex: selected ? '0' : '-1',
    });
    tab.textContent = label;
    tablist.append(tab);

    const panel = createElement('div', 'ai-concierge__panel', {
      role: 'tabpanel',
      id: panelId,
      'aria-labelledby': tabId,
    });
    panel.hidden = !selected;

    if (caption) {
      const captionElement = createElement('p', 'ai-concierge__caption');
      captionElement.textContent = caption;
      panel.append(captionElement);
    }

    if (chips.length) {
      const chipList = createElement('div', 'ai-concierge__chips');
      chips.forEach((chip) => {
        const button = createElement('button', 'ai-concierge__chip', { type: 'button' });
        button.textContent = chip.label;
        button.dataset.prompt = chip.prompt;
        chipList.append(button);
      });
      panel.append(chipList);
    }

    wrapper.append(panel);
  });

  return wrapper;
};

const initTabs = (block) => {
  const tabs = [...block.querySelectorAll('.ai-concierge__tab')];

  const select = (selected) => {
    tabs.forEach((tab) => {
      const isSelected = tab === selected;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      block.querySelector(`#${tab.getAttribute('aria-controls')}`).hidden = !isSelected;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));

    // Arrow keys move between tabs, as for any tab list
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;

      const next = tabs[(index + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
      event.preventDefault();
    });
  });
};

/** In the page, the card can go full screen, for a conversation with room to breathe. */
const initExpand = (card, button) => {
  const setExpanded = (expanded) => {
    card.classList.toggle(EXPANDED_CLASS, expanded);
    document.documentElement.classList.toggle(SCROLL_LOCK_CLASS, expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', expanded ? LABELS.collapse : LABELS.expand);
  };

  button.addEventListener('click', () => setExpanded(!card.classList.contains(EXPANDED_CLASS)));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && card.classList.contains(EXPANDED_CLASS)) {
      setExpanded(false);
      button.focus();
    }
  });
};

/** The message box, so the visitor can type right away - once the agent is there. */
const focusMessageBox = (card) => (card.querySelector('textarea.chat-input:not(:disabled)') ?? card).focus();

/**
 * Floating, the card is a window that the bar at the bottom of the page expands into. The
 * agent - over a megabyte of script - only loads the first time the window opens, and while it
 * is open: it measures itself and cannot do so hidden.
 */
const initFloating = (block, card, launcher, closeButton, onFirstOpen) => {
  let opened = false;

  // The bar makes way for the window it expands into, and comes back when it closes
  const setOpen = (open) => {
    card.hidden = !open;
    launcher.hidden = open;
    block.classList.toggle(OPEN_CLASS, open);
    document.documentElement.classList.toggle(FLOATING_OPEN_PAGE_CLASS, open);
    launcher.setAttribute('aria-expanded', String(open));
  };

  const close = () => {
    setOpen(false);
    launcher.focus();
  };

  launcher.addEventListener('click', () => {
    setOpen(true);
    focusMessageBox(card);

    if (!opened && onFirstOpen) {
      opened = true;
      onFirstOpen().then(() => !card.hidden && focusMessageBox(card));
    }
  });

  closeButton.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !card.hidden) close();
  });
};

/**
 * The tabs and chips only help start a conversation - once the agent leaves its initial
 * state they make way for the conversation itself.
 */
const watchConversation = (block, mount) => {
  const observer = new MutationObserver(() => {
    const container = mount.querySelector('.brand-concierge-container');

    if (container && !container.classList.contains(AGENT_INITIAL_STATE_CLASS)) {
      block.classList.add(CONVERSATION_STARTED_CLASS);
      observer.disconnect();
    }
  });

  observer.observe(mount, {
    subtree: true, attributes: true, attributeFilter: ['class'], childList: true,
  });
};

/** An authored cell's content, moved into an element of the design. */
const fromCell = (cell, tag, className) => {
  if (!cell || !(cell.textContent.trim() || cell.querySelector('picture, img'))) return null;

  const element = createElement(tag, className);
  // A heading or paragraph of its own would nest in the element: its content is enough
  const only = cell.children.length === 1 && cell.firstElementChild.matches('p, h1, h2, h3, h4, h5, h6');
  element.append(...(only ? cell.firstElementChild : cell).childNodes);
  return element;
};

export default function decorate(block) {
  const { settings, audiences } = readContent(block);
  const text = (key) => settings[key]?.textContent.trim() || '';
  const floating = block.classList.contains('floating');

  blockCount += 1;
  const id = `ai-concierge-${blockCount}`;

  const card = createElement('div', 'ai-concierge__card', { id: `${id}-card` });
  const content = [];

  if (floating) {
    block.classList.add(FLOATING_CLASS);

    const launcher = createElement('button', 'ai-concierge__launcher', {
      type: 'button',
      'aria-controls': card.id,
      'aria-expanded': 'false',
    });
    const launcherText = createElement('span', 'ai-concierge__label');
    launcherText.textContent = text('bar-text') || LABELS.bar;
    launcher.append(launcherText);
    content.push(launcher);

    card.hidden = true;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', LABELS.dialog);
    card.tabIndex = -1;
  } else {
    const header = createElement('div', 'ai-concierge__header');
    header.append(...[
      fromCell(settings.eyebrow, 'p', 'ai-concierge__eyebrow'),
      fromCell(settings.title, 'h2', 'ai-concierge__title'),
      fromCell(settings.subtitle, 'div', 'ai-concierge__subtitle'),
    ].filter(Boolean));
    if (header.children.length) content.push(header);
  }

  const stage = createElement('div', 'ai-concierge__stage');
  const background = !floating && fromCell(settings.background, 'div', 'ai-concierge__background');
  if (background) stage.append(background);
  stage.append(card);
  content.push(stage);

  const cornerButton = createElement('button', floating ? 'ai-concierge__close' : 'ai-concierge__expand', {
    type: 'button',
    'aria-label': floating ? LABELS.close : LABELS.expand,
    ...(!floating && { 'aria-expanded': 'false' }),
  });
  card.append(cornerButton);

  card.append(...[
    fromCell(settings['card-title'], 'h3', 'ai-concierge__heading'),
    fromCell(settings['card-text'], 'div', 'ai-concierge__description'),
  ].filter(Boolean));

  if (audiences.length) card.append(buildAudiences(audiences, id));

  // The agent keeps a single conversation per page: a second block has no agent
  const mount = !agentStarted && createElement('div', 'ai-concierge__agent', { id: AGENT_ID });
  if (mount) card.append(mount);

  const footer = createElement('div', 'ai-concierge__footer');
  footer.append(...[
    fromCell(settings.privacy, 'p', 'ai-concierge__privacy'),
    fromCell(settings['powered-by'], 'p', 'ai-concierge__credit'),
  ].filter(Boolean));
  if (footer.children.length) card.append(footer);

  block.replaceChildren(...content);
  initTabs(block);

  if (!mount) {
    if (floating) initFloating(block, card, block.querySelector('.ai-concierge__launcher'), cornerButton);
    else initExpand(card, cornerButton);
    return;
  }

  agentStarted = true;

  block.querySelectorAll('.ai-concierge__chip').forEach((chip) => {
    chip.addEventListener('click', () => ask(mount, chip.dataset.prompt));
  });

  watchConversation(block, mount);

  const options = {
    placeholder: text('placeholder'),
    noticeTitle: text('notice-title'),
    noticeText: text('notice-text'),
    stickySession: ['yes', 'true'].includes(text('keep-chat').toLowerCase()),
    prompts: [...new Set(audiences.flatMap(({ chips }) => chips.map((chip) => chip.prompt)))],
  };
  // eslint-disable-next-line no-console
  const start = () => startAgent(mount, options).catch((error) => console.error(error));

  if (floating) {
    initFloating(block, card, block.querySelector('.ai-concierge__launcher'), cornerButton, start);
  } else {
    initExpand(card, cornerButton);
    start();
  }
}
