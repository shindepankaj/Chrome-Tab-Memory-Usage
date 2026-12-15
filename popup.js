const listEl = document.getElementById('list');
const totalEl = document.getElementById('total');
const titleToggleEl = document.getElementById('titleToggle');

const MED_THRESHOLD_MB = 100;
const HIGH_THRESHOLD_MB = 250;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLoadClasses(mb) {
  if (mb === null) return { rowClass: '', badgeClass: 'na' };
  if (mb >= HIGH_THRESHOLD_MB) return { rowClass: 'high-load', badgeClass: 'high' };
  if (mb >= MED_THRESHOLD_MB) return { rowClass: 'med-load', badgeClass: 'med' };
  return { rowClass: '', badgeClass: '' };
}

chrome.storage.local.get({ titlePrefixEnabled: true }, ({ titlePrefixEnabled }) => {
  titleToggleEl.checked = titlePrefixEnabled;
});

titleToggleEl.addEventListener('change', async () => {
  const enabled = titleToggleEl.checked;
  await chrome.storage.local.set({ titlePrefixEnabled: enabled });
  chrome.runtime.sendMessage({ type: 'TOGGLE_TITLE_PREFIX', enabled });
});

async function scanTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true });

  const results = await Promise.all(
    tabs.map(async (tab) => {
      if (!tab.url || !tab.url.startsWith('http') || tab.discarded) {
        return { tab, mb: null, status: tab.discarded ? 'Suspended' : 'N/A' };
      }
      try {
        const [{ result }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => (performance.memory ? performance.memory.usedJSHeapSize : null)
        });
        const mb = result ? +(result / (1024 * 1024)).toFixed(1) : null;
        return { tab, mb, status: 'N/A' };
      } catch {
        return { tab, mb: null, status: 'Restricted' };
      }
    })
  );

  results.sort((a, b) => (b.mb ?? -1) - (a.mb ?? -1));

  let totalMB = 0;
  let html = '';

  for (const { tab, mb, status } of results) {
    if (mb !== null) totalMB += mb;
    const title = escapeHtml(tab.title || tab.url || 'Untitled');
    const { rowClass, badgeClass } = getLoadClasses(mb);

    html += `
      <div class="tab-item ${rowClass}">
        <span class="title" title="${title}">${title}</span>
        <span class="mem ${badgeClass}">
          ${mb !== null ? `${mb} MB` : status}
        </span>
      </div>
    `;
  }

  listEl.innerHTML = html;
  totalEl.textContent = `${totalMB.toFixed(1)} MB`;
}

scanTabs();
setInterval(scanTabs, 1000);
