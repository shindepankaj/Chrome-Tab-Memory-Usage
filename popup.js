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

    // Offer to suspend heavy tabs. The active tab and tabs playing audio are skipped
    // because Chrome cannot discard the former and discarding the latter cuts the sound.
    const canDiscard = mb !== null && mb >= MED_THRESHOLD_MB && !tab.active && !tab.audible && !tab.discarded;
    const discardBtn = canDiscard
      ? `<button class="discard-btn" data-tab-id="${tab.id}" title="Suspend this tab to free memory">Suspend</button>`
      : '';

    html += `
      <div class="tab-item ${rowClass}">
        <span class="title" title="${title}">${title}</span>
        <span class="right">
          ${discardBtn}
          <span class="mem ${badgeClass}">
            ${mb !== null ? `${mb} MB` : status}
          </span>
        </span>
      </div>
    `;
  }

  // Don't rebuild the list while the pointer is on a button, or the click would be lost.
  if (hoveringButton) return;

  listEl.innerHTML = html;
  totalEl.textContent = `${totalMB.toFixed(1)} MB`;
}

let hoveringButton = false;

listEl.addEventListener('mouseover', (e) => {
  if (e.target.closest('.discard-btn')) hoveringButton = true;
});

listEl.addEventListener('mouseout', (e) => {
  if (e.target.closest('.discard-btn')) hoveringButton = false;
});

listEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('.discard-btn');
  if (!btn) return;
  btn.disabled = true;
  btn.textContent = '…';
  hoveringButton = false;
  try {
    await chrome.tabs.discard(Number(btn.dataset.tabId));
  } catch {
    // Tab may have closed or become non-discardable
  }
  scanTabs();
});

scanTabs();
setInterval(scanTabs, 1000);
