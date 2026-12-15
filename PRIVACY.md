# Privacy Policy — Tab Memory Monitor (Exact OS RAM)

**Last Updated:** December 2026

## Overview

**Tab Memory Monitor (Exact OS RAM)** is designed with a strict local-only architecture. The extension does not collect, store, transmit, or sell any user data, browsing history, or system telemetry.

## Data Accessed and How It Is Used

To display live memory usage in the extension popup, the extension reads the following data locally on your device:

1. **Open Tab Metadata (`tabs` permission):**
   - Reads the IDs, titles, URLs, and discarded status of tabs in your current browser window solely to render the list inside the popup UI.
2. **Renderer Process Memory (`processes` permission):**
   - Maps each open tab to its Chromium process ID and reads private memory allocation (`privateMemory`) to display per-tab and total window RAM usage.

## Data Storage & Retention

- **No Persistent Storage:** The extension does not write data to `chrome.storage`, `localStorage`, cookies, or IndexedDB.
- **Ephemeral Execution:** All memory and tab calculations happen exclusively in volatile memory while the popup window is open and are immediately discarded when the popup closes.

## Third-Party Sharing & Network Requests

- The extension makes **zero external network requests**.
- No analytics, crash reporting, tracking pixels, or third-party SDKs are included.
- No information ever leaves your browser.

## Contact & Questions

If you have questions about this privacy policy or the extension's source code, please open an issue in the project's GitHub repository.
