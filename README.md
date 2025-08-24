# Website Highlight Saver Extension

A browser extension that allows users to highlight text on any website, save those highlights, and manage them through a popup interface. This extension is designed for simplicity, modern UI, and ease of use.

## Features

- Highlight text on any webpage and save it with a single click.
- Popup interface to view, filter, and sort saved highlights.
- Simple, modern UI for both popup and highlight actions.
- Options page for extension settings (if implemented).
- Persistent storage of highlights using Chrome extension APIs.

## File Overview

### content.js

Content script that detects text selection, displays a popup to save highlights, and sends highlight data to the background script.

### content.css

Styles for the highlight popup and highlighted text on webpages.

### background.js

Handles background tasks such as saving highlights and communicating between content and popup scripts.

### popup.html

Main popup UI for viewing, filtering, and sorting highlights. Contains filter input, sort dropdown, highlights list, and action buttons.

### popup.js

Logic for rendering highlights, filtering, sorting, and handling user actions in the popup.

### popup.css

Styles for the popup UI, including container, highlight list, and buttons.

### options.html / options.js

(Optional) UI and logic for extension options/settings.

### manifest.json

Extension manifest declaring scripts, permissions, icons, and other metadata.

### icons/

Folder containing extension icons in various sizes.

## How It Works

1. **Highlighting:** Select text on any webpage. A popup appears near the selection, allowing you to save the highlight.
2. **Saving:** Clicking the popup sends the highlight (text, URL, domain, timestamp) to the background script for storage.
3. **Managing:** Open the extension popup to view all saved highlights. Use the filter input to search by text or domain, and the sort dropdown to order by newest, oldest, or other criteria.
4. **Styling:** All UI components use modern, clean styles for a pleasant user experience.

## Installation

1. Download or clone the repository.
2. Open Chrome and go to `chrome://extensions`.
3. Enable "Developer mode".
4. Click "Load unpacked" and select the extension folder.
5. The extension icon will appear in your browser toolbar.

## Usage

- Select text on any webpage to trigger the highlight popup.
- Click the popup to save the highlight.
- Click the extension icon to open the popup and manage your highlights.
- Use filter and sort options to organize your highlights.

## Permissions

- Access to activeTab and storage is required for saving and retrieving highlights.
- Content scripts run on all websites (or as specified in `manifest.json`).

## Customization

- Modify `popup.css` and `content.css` for custom styles.
- Extend `options.html` and `options.js` for additional settings.
- Update `background.js` for advanced storage or sync features.

## Troubleshooting

- If you see "Extension context invalidated", reload the extension and refresh the page.
- Make sure all files are present and correctly referenced in `manifest.json`.
- For issues with saving highlights, check background and content script permissions.
