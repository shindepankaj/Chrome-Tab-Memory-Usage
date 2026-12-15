# Privacy Policy — Tab Memory Monitor

**Last Updated:** December 2026

## Overview

**Tab Memory Monitor** is designed with a strict local-only architecture. The extension does not collect, transmit, or sell any user data, browsing history, page contents, or system telemetry. The only thing it stores, locally on your device, is a single on/off display preference.

## Data Accessed and How It Is Used

To display live JavaScript heap usage in the extension popup and tab titles, the extension accesses the following data locally on your device:

1. **Open Tab Metadata (`tabs` permission):**
   - Reads the IDs, titles, URLs, and discarded status of open tabs to render the popup list and trigger tab-title updates when tabs finish loading or become active.
2. **JavaScript Heap Memory & Tab Title Prefix (`scripting` & `<all_urls>` permissions):**
   - Executes a minimal read-only snippet (`performance.memory.usedJSHeapSize`) inside open `http://` and `https://` tabs to retrieve V8 JavaScript heap size in bytes and prepends `[XX MB]` to `document.title` locally in your browser.
   - Does **not** read, scrape, or alter page body content, form inputs, cookies, or network traffic.
3. **Periodic Background Scheduling (`alarms` permission):**
   - Uses `chrome.alarms` solely to wake the local background service worker once per minute so open tab titles stay updated with current memory usage.
4. **User Preference Storage (`storage` permission):**
   - Uses `chrome.storage.local` to save one setting, `titlePrefixEnabled` (a true/false value), so your "Show memory in tab titles" choice persists across browser restarts.
   - This setting is stored only on your device and is never synced or transmitted.

## Data Storage & Retention

- **Minimal Persistent Storage:** The only data written to disk is the `titlePrefixEnabled` on/off preference in `chrome.storage.local`. The extension does not store tab titles, URLs, memory readings or browsing history, and does not use `localStorage`, cookies, or IndexedDB.
- **Ephemeral Execution:** All memory readings and tab-title prefixes exist only in volatile memory for the lifetime of the open tab or popup session and are never logged to disk.

## Third-Party Sharing & Network Requests

- The extension makes **zero external network requests**.
- No analytics, crash reporting, tracking pixels, or third-party SDKs are included.
- No information ever leaves your browser.

## Contact & Questions

If you have questions about this privacy policy or the extension's source code, please open an issue in the project's GitHub repository.
