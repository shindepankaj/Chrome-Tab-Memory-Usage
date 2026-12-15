# Tab Memory Monitor

[![Release](https://img.shields.io/github/v/release/shindepankaj/Chrome-Tab-Memory-Usage?logo=github)](https://github.com/shindepankaj/Chrome-Tab-Memory-Usage/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/shindepankaj/Chrome-Tab-Memory-Usage/total?logo=github&label=downloads)](https://github.com/shindepankaj/Chrome-Tab-Memory-Usage/releases)
[![Stars](https://img.shields.io/github/stars/shindepankaj/Chrome-Tab-Memory-Usage?style=flat&logo=github)](https://github.com/shindepankaj/Chrome-Tab-Memory-Usage/stargazers)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?logo=googlechrome&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)


A lightweight **Manifest V3** Chrome extension for **Google Chrome** (and Chromium-based browsers) that displays real-time JavaScript heap memory usage (`usedJSHeapSize`) in both a toolbar popup and directly inside every browser tab's title (e.g., `[42 MB] Page Title`).

---

## Features

- **Tab-Title Memory Prefix (`[42 MB] Page Title`):** A background service worker (`background.js`) prepends each tab's current JavaScript heap usage directly to its browser tab title, updating on page load, tab switch, and via a periodic 1-minute `chrome.alarms` schedule.
- **Live Popup Breakdown:** Click the extension icon to view all open tabs in the current window sorted from highest to lowest memory consumption, refreshed every second while the popup is open.
- **One-Click Suspend for Heavy Tabs:** Tabs using 100 MB or more of JS heap get a **Suspend** button in the popup. Clicking it discards the tab to free its memory (it reloads when you return to it). The active tab and tabs playing audio are skipped.
- **High-Load Highlighting:** Popup rows turn amber at 100 MB and red at 250 MB, and tab-title prefixes show a 🟡 or 🔴 marker at the same thresholds.
- **Chrome Stable Compatible:** Uses `chrome.scripting` and `performance.memory.usedJSHeapSize` so it works out of the box on standard Chrome releases without requiring Chrome Dev or Canary.
- **Suspended & Restricted Tab Handling:** Cleanly labels discarded/suspended tabs and skips browser-protected pages (`chrome://`, Chrome Web Store) without errors.

---

## Project Structure

```text
├── manifest.json
├── background.js
├── popup.html
├── popup.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── .github/
│   └── workflows/
│       ├── release.yml
│       └── traffic.yml
├── README.md
├── PRIVACY.md
└── LICENSE
```

---

## Installation (Load Unpacked)

1. Download or clone this repository (or download the latest release archive from `/releases/latest` and extract it).
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Pin **Tab Memory Monitor** to your toolbar and click its icon to inspect live tab memory usage.
6. In the popup, use the **Suspend** button next to a heavy tab to free its memory, and the toggle to turn tab-title prefixes on or off.

---

## Permissions Explained

| Permission | Purpose |
| :--- | :--- |
| `tabs` | Lists open tabs in the active window along with their titles, URLs, and discarded status, and detects tab activation or title updates. |
| `scripting` | Evaluates `performance.memory.usedJSHeapSize` inside open web tabs and updates `document.title` with the `[XX MB]` memory prefix. |
| `alarms` | Wakes the Manifest V3 background service worker once per minute to refresh `[XX MB]` tab-title prefixes across open tabs. |
| `storage` | Saves a single local setting (`titlePrefixEnabled`, a true/false value) so your "Show memory in tab titles" choice is remembered. No tab, URL or memory data is stored. |
| `<all_urls>` | Allows the popup and background service worker to read heap usage and update tab titles across any open `http://` or `https://` website. |

---

## Note on JS Heap vs. Total Process RAM

Standard Chrome Stable extensions cannot access OS-level renderer process RAM (`chrome.processes` is restricted to Chrome Dev/Canary). This extension measures each tab's **V8 JavaScript heap (`usedJSHeapSize`)**, which reflects script and object memory usage rather than total process footprint (DOM, GPU, and decoded images).

---

## Privacy

All memory and tab data is read and applied locally in your browser and is never stored, logged, or transmitted externally. See [PRIVACY.md](PRIVACY.md) for full details.

---

## License

This project is open source and available under the [MIT License](LICENSE).
