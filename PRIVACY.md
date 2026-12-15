# Privacy Policy — Tab Memory Monitor

**Last Updated:** December 2026

## Overview

**Tab Memory Monitor** is designed with a strict local-only architecture. The extension does not collect, store, transmit, or sell any user data, browsing history, page contents, or system telemetry.

## Data Accessed and How It Is Used

To display live JavaScript heap usage in the extension popup, the extension reads the following data locally on your device:

1. **Open Tab Metadata (`tabs` permission):**
   - Reads the IDs, titles, URLs, and discarded status of tabs in your current browser window solely to render the list inside the popup UI.
2. **JavaScript Heap Memory (`scripting` & `<all_urls>` permissions):**
   - Executes a minimal read-only snippet (`performance.memory.usedJSHeapSize`) inside open `http://` and `https://` tabs while the popup is open to retrieve V8 JavaScript heap size in bytes.
   - Does **not** read, modify, or scrape page DOM content, form inputs, cookies, or network traffic.

## Data Storage & Retention

- **No Persistent Storage:** The extension does not write data to `chrome.storage`, `localStorage`, cookies, or IndexedDB.
- **Ephemeral Execution:** All memory and tab calculations happen exclusively in volatile memory while the popup window is open and are immediately discarded when the popup closes.

## Third-Party Sharing & Network Requests

- The extension makes **zero external network requests**.
- No analytics, crash reporting, tracking pixels, or third-party SDKs are included.
- No information ever leaves your browser.

## Contact & Questions

If you have questions about this privacy policy or the extension's source code, please open an issue in the project's GitHub repository.
