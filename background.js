const ALARM_NAME = 'update-tab-memory-titles';

async function updateTabTitle(tab) {
  if (!tab || !tab.id || !tab.url || !tab.url.startsWith('http') || tab.discarded) {
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (!performance.memory) return;
        const mb = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024));
        const cleanTitle = document.title.replace(/^\[[\d.]+ MB\]\s*/, '');
        const nextTitle = `[${mb} MB] ${cleanTitle}`;
        if (document.title !== nextTitle) {
          document.title = nextTitle;
        }
      }
    });
  } catch {
    // Ignore restricted pages (chrome://, Chrome Web Store, etc.)
  }
}

async function updateAllTabs() {
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.map(updateTabTitle));
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
  updateAllTabs();
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
  updateAllTabs();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    updateAllTabs();
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.title) {
    updateTabTitle(tab);
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    updateTabTitle(tab);
  } catch {
    // Tab may have closed
  }
});
