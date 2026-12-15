# Tab Memory Monitor

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

A lightweight **Manifest V3** Chrome extension for **Google Chrome** (and Chromium-based browsers) that displays real-time JavaScript heap memory usage (`usedJSHeapSize`) for every open tab in your current window.

---

## Features

- **Chrome Stable Compatible:** Uses `chrome.scripting` and `performance.memory.usedJSHeapSize` so it works out of the box on standard Chrome releases without requiring Chrome Dev or Canary.
- **Live 1-Second Updates:** Automatically refreshes tab memory readings every second while the popup is open, with zero background polling when closed.
- **Sorted by Memory Usage:** Ranks open tabs from highest to lowest memory consumption along with a live window total.
- **Suspended & Restricted Tab Handling:** Cleanly labels discarded/suspended tabs and browser-protected pages (`chrome://`, Chrome Web Store) without throwing errors.

---

## Project Structure

```text
├── manifest.json
├── popup.html
├── popup.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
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

---

## Permissions Explained

| Permission | Purpose |
| :--- | :--- |
| `tabs` | Lists open tabs in the active window along with their titles, URLs, and discarded status. |
| `scripting` | Evaluates `performance.memory.usedJSHeapSize` inside open web tabs to measure V8 JavaScript heap usage. |
| `<all_urls>` | Allows the extension popup to query JavaScript heap usage across any open `http://` or `https://` website. |

---

## Note on JS Heap vs. Total Process RAM

Standard Chrome Stable extensions cannot access OS-level renderer process RAM (`chrome.processes` is restricted to Chrome Dev/Canary). This extension measures each tab's **V8 JavaScript heap (`usedJSHeapSize`)**, which reflects script and object memory usage rather than total process footprint (DOM, GPU, and decoded images).

---

## Privacy

All memory and tab data is read locally in memory while the popup is open and is never stored, logged, or transmitted externally. See [PRIVACY.md](PRIVACY.md) for full details.

---

## License

This project is open source and available under the [MIT License](LICENSE).
