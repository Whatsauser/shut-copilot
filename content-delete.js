// This script basically just removes copilot ids, classes, and react stuff from the html

const shitToRemove = ['#copilot-chat-header-button',
                      'a[href="/copilot"]',
                      'button[data-telemetry-action="global.copilot_menu.open_menu"]',
                      'button.prc-Button-ButtonBase-9n-Xk.appHeaderButton__sQ5HIU.CopilotMenu__oPrKz5.hide-sm.hide-md',
                      'button.prc-Button-ButtonBase-9n-Xk.panelToggle__C2THKB.prc-Button-IconButton-fyge7',
                      'button.prc-Button-ButtonBase-9n-Xk.contextBubbleMenuItem__01lJB4.prc-Button-IconButton-fyge7[data-telemetry-action*="dashboard.lists.open_copilot_chat"]',
                      'button.prc-Button-ButtonBase-9n-Xk.styles-module_gNfHta_appHeaderButton.CopilotItems-module_V6fXDW_CopilotMenu.hide-sm.hide-md',
                      'button.prc-Button-ButtonBase-9n-Xk.prc-Button-IconButton-fyge7[data-telemetry-action*="copilot.diff_chat.ask_about_diff"]',
                      '#' + CSS.escape('_r_19_/page/root/option/global%3Acopilot'),
                      'li.ActionListItem--hasSubItem:has(a[href*="/settings/copilot/"])',
                      'li:has(> a[href="/settings/copilot"])',
                      'ul > li > a[data-tab-item="agents"]'
                     ];

const selectors = [
  'react-partial[partial-name="copilot-chat-input-partial"]',
  '[data-partial-name="copilot-chat-input-partial"]',
  '.copilot-chat-input-partial',
  '#copilot-chat-input-partial'
];

let text = null;
let observer = null;

// removes id/class objects in the html
function removeElements() {
  shitToRemove.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => el.remove());
  });
}

// Mostly for the main page, which uses react-partial for the Copilot chat input
function deleteCopilotPartial() {
  document.querySelectorAll(selectors.join(',')).forEach((el) => el.remove());
}

function buildGreeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  return `Good ${part}, ${name}!`;
}

// Grabs the greeting from the main page to make our own
function readGreeting() {
  if (text) return;
  const heading = document.querySelector('.greeting__PzRlL2:not([data-custom-greeting])');
  if (heading) {
    text = heading.textContent.trim();
    return;
  }

  const data = document.querySelector(
    'react-partial[partial-name="copilot-chat-input-partial"] script[data-target="react-partial.embeddedData"]'
  );
  if (data) {
    try {
      const name = JSON.parse(data.textContent).props.displayName;
      if (name) text = buildGreeting(name);
    } catch (e) {
      console.warn('Could not parse greeting data', e);
    }
  }
}

// Creates our custom greeting to put on the front page
function addGreeting() {
  if (!text) return;

  if (document.querySelector('[data-custom-greeting]')) return;

  const container = document.querySelector('.copilotPreview__container');
  if (!container) return;

  const span = document.createElement('span');
  span.className = 'h2 greeting__PzRlL2';
  span.dataset.customGreeting = 'true';
  span.textContent = `${text} We removed Copilot for you ;)`;
  container.appendChild(span);
}

// removes Copilot from the profile dropdown
function removeCopilotMenuItem() {
  document.querySelectorAll('a[href="/settings/copilot"]').forEach((a) => {
    (a.closest('li') || a).remove();
  });
}


function run() {
  observer.disconnect();
  readGreeting();
  removeElements();
  deleteCopilotPartial();
  addGreeting();
  removeCopilotMenuItem();
  observer.observe(document.body, { childList: true, subtree: true });
}

function setEnabled(on) {
  if (on && !observer) {
    observer = new MutationObserver(run);
    run();
  } else if (!on && observer) {
    observer.disconnect();
    observer = null;
  }
}

// remembers if the remover is enabled or not, otherwise the extension has alziheimers
chrome.storage.sync.get({ enabled: false }, ({ enabled }) => setEnabled(enabled));
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) setEnabled(changes.enabled.newValue);
});
