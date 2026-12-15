const ALARM_NAME = 'update-tab-memory-titles';
const MED_THRESHOLD_MB = 100;
const HIGH_THRESHOLD_MB = 250;

async function isTitlePrefixEnabled() {
  const { titlePrefixEnabled = true } = await chrome.storage.local.get({ titlePrefixEnabled: true });
  return titlePrefixEnabled;
}

async function applyTabTitle(tab, enabled) {
  if (!tab || !tab.id || !tab.url || !tab.url.startsWith('http') || tab.discarded) {
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [enabled, MED_THRESHOLD_MB, HIGH_THRESHOLD_MB],
      func: (isEnabled, medThreshold, highThreshold) => {
        const cleanTitle = document.title.replace(/^\[(?:🔴\s*|🟡\s*|⚠️\s*)?[\d.]+ MB\]\s*/, '');

        if (!isEnabled) {
          if (document.title !== cleanTitle) {
            document.title = cleanTitle;
          }
          return;
        }

        if (!performance.memory) return;
        const mb = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024));

        let badge = '';
        if (mb >= highThreshold) {
          badge = '🔴 ';
        } else if (mb >= medThreshold) {
          badge = '🟡 ';
        }

        const nextTitle = `[${badge}${mb} MB] ${cleanTitle}`;
        if (document.title !== nextTitle) {
          document.title = nextTitle;
        }
      }
    });
  } catch {
    // Ignore restricted pages (chrome://, Chrome Web Store, etc.)
  }
}

async function syncAllTabs(forcedState) {
  const enabled = typeof forcedState === 'boolean' ? forcedState : await isTitlePrefixEnabled();
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.map((tab) => applyTabTitle(tab, enabled)));
}

chrome.runtime.onInstalled.addListener(async () => {
  const { titlePrefixEnabled } = await chrome.storage.local.get('titlePrefixEnabled');
  if (typeof titlePrefixEnabled !== 'boolean') {
    await chrome.storage.local.set({ titlePrefixEnabled: true });
  }
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
  syncAllTabs();
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
  syncAllTabs();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    syncAllTabs();
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.title) {
    const enabled = await isTitlePrefixEnabled();
    if (enabled) {
      applyTabTitle(tab, true);
    }
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const enabled = await isTitlePrefixEnabled();
    if (!enabled) return;
    const tab = await chrome.tabs.get(tabId);
    applyTabTitle(tab, true);
  } catch {
    // Tab may have closed
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === 'TOGGLE_TITLE_PREFIX') {
    syncAllTabs(Boolean(message.enabled));
  }
});
