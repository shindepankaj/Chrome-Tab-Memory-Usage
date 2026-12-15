const listEl = document.getElementById('list');
const totalEl = document.getElementById('total');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function renderProcesses(processes) {
  const tabs = await chrome.tabs.query({ currentWindow: true });

  const tabProcessEntries = await Promise.all(
    tabs.map(async (tab) => {
      if (tab.discarded) return { tab, processId: null };
      try {
        const processId = await chrome.processes.getProcessIdForTab(tab.id);
        return { tab, processId };
      } catch {
        return { tab, processId: null };
      }
    })
  );

  const tabsPerProcess = {};
  for (const { processId } of tabProcessEntries) {
    if (processId !== null) {
      tabsPerProcess[processId] = (tabsPerProcess[processId] || 0) + 1;
    }
  }

  const results = tabProcessEntries.map(({ tab, processId }) => {
    const proc = processId !== null ? processes[processId] : null;
    const mb =
      proc && typeof proc.privateMemory === 'number'
        ? +(proc.privateMemory / (1024 * 1024)).toFixed(1)
        : null;
    const sharedCount = processId !== null ? tabsPerProcess[processId] : 1;
    return { tab, processId, mb, sharedCount };
  });

  results.sort((a, b) => (b.mb ?? -1) - (a.mb ?? -1));

  const countedProcesses = new Set();
  let totalUniqueMB = 0;
  let html = '';

  for (const { tab, processId, mb, sharedCount } of results) {
    if (mb !== null && processId !== null && !countedProcesses.has(processId)) {
      totalUniqueMB += mb;
      countedProcesses.add(processId);
    }

    const title = escapeHtml(tab.title || tab.url || 'Untitled');
    const sharedBadge =
      sharedCount > 1
        ? `<span class="shared" title="Shared across ${sharedCount} same-site tabs"> (÷${sharedCount})</span>`
        : '';

    html += `
      <div class="tab-item">
        <span class="title" title="${title}">${title}</span>
        <span class="mem ${mb === null ? 'na' : ''}">
          ${mb !== null ? `${mb} MB${sharedBadge}` : 'Suspended'}
        </span>
      </div>
    `;
  }

  listEl.innerHTML = html;
  totalEl.textContent = `${totalUniqueMB.toFixed(1)} MB`;
}

if (!chrome.processes) {
  listEl.innerHTML = `<div class="error"><code>chrome.processes</code> is unavailable. Load this extension in <strong>Chrome Dev</strong> or <strong>Chrome Canary</strong>.</div>`;
} else {
  chrome.processes.getProcessInfo([], true).then(renderProcesses);

  chrome.processes.onUpdatedWithMemory.addListener((processes) => {
    renderProcesses(processes);
  });
}
