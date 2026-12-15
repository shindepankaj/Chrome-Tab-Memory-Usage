# Tab Memory Monitor (Exact OS RAM)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

A lightweight **Manifest V3** Chrome extension for **Chrome Dev** and **Chrome Canary** that displays real-time, exact OS-level private RAM usage (`privateMemory`) for every open tab in your current window.

---

## Features

- **Exact OS-Level Memory:** Uses the `chrome.processes` API to read actual private renderer memory (`privateMemory`), matching Chrome's built-in Task Manager (`Shift + Esc`).
- **Live 1-Second Updates:** Streams real-time memory changes via `chrome.processes.onUpdatedWithMemory` while the popup is open, with zero background polling when closed.
- **Shared Process Detection:** Flags same-site tabs that share a single Chromium renderer process (`÷2`, `÷3`, etc.) and deduplicates process IDs when calculating total window memory.
- **Suspended Tab Awareness:** Cleanly identifies discarded/suspended tabs without triggering errors.
- **Zero Host Permissions:** Reads process metrics directly from the browser without injecting scripts into web pages or requesting `<all_urls>`.

---

## Requirements

Because `chrome.processes` is restricted to pre-release Chromium channels, you must run this extension on:
- **Google Chrome Dev**, or
- **Google Chrome Canary**

*(It will display an informational notice if loaded on Chrome Stable or Beta.)*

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
└── PRIVACY.md
```

---

## Installation (Load Unpacked)

1. Download or clone this repository (or download the latest release archive from `/releases/latest` and extract it).
2. Open **Chrome Dev** or **Chrome Canary** and navigate to `chrome://extensions`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Pin **Tab Memory Monitor** to your toolbar and click its icon to inspect live tab memory usage.

---

## Permissions Explained

| Permission | Purpose |
| :--- | :--- |
| `tabs` | Lists open tabs in the active window along with their titles, URLs, and discarded status. |
| `processes` | Maps each tab ID to its Chromium renderer process ID and reads real-time `privateMemory` metrics. |

---

## Privacy

All process and tab data is read locally in memory while the popup is open and is never stored, logged, or transmitted externally. See [PRIVACY.md](PRIVACY.md) for full details.

---

## License

This project is open source and available under the [MIT License](LICENSE).
