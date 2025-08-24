# Website Highlight Saver (Chrome Extension, MV3, React + Vite)

A production-grade Chrome extension that lets users highlight text on any webpage, save it locally, and optionally get an AI summary via OpenAI.

## Key Features
- **Highlight anywhere**: Select text on any page and a small bubble appears to “Save Highlight?”.
- **Saved highlights list**: Click the extension icon to view a scrollable list; open the source page, or delete items.
- **Optional AI summary**: Click “Summarize” to generate a quick summary of all saved highlights (uses OpenAI API if configured).
- **Local-first**: Uses `chrome.storage.local` for persistence. No backend required.
- **MV3-compliant**: Service worker background, content script, strict permissions, and robust messaging.

## Why this is production-ready
- **MV3 safe bundling**: Content script does not import shared chunks; it communicates via `chrome.runtime` messages to the background worker. This avoids module loading issues in content scripts.
- **Robust selection UI**: Bubble uses viewport coordinates and multi-rect selection handling; resilient across pages.
- **Minimal permissions**: Only `storage`, `activeTab`, `scripting`, and host permission for `api.openai.com` when summarizing.
- **Clear separation of concerns**: Content (UI/UX on page) vs Background (data, API, and messaging) vs Popup/Options (user controls and configuration).
- **Types + stricter TS**: Strong TypeScript typing for messages, storage, and UI components.
- **Build + packaging**: One command to build and another to zip for the Chrome Web Store.

## Tech Stack
- React 19, TypeScript 5, Vite 7
- Chrome Extensions Manifest V3 (service worker background)

## Project Structure
```
/ (root)
  background/
    index.ts            # Service worker (storage access + OpenAI)
  content/
    index.ts            # Selection detection + “Save Highlight?” bubble
  options/
    index.html
    main.tsx
    options-app.tsx     # Options UI (store OpenAI API key)
  popup/
    index.html
    main.tsx
    popup-app.tsx       # Popup UI (list, delete, summarize)
  public/
    content/content.css # Minimal bubble font style
    manifest.json       # MV3 manifest
  src/
    storage.ts          # Local storage helpers
    types.ts            # Shared types and message shapes
  vite.config.ts
  tsconfig.*.json
  package.json
```

## Setup
1. Install deps
```bash
npm install
```
2. Build
```bash
npm run build
```
3. Load in Chrome
- Open `chrome://extensions`
- Enable Developer mode
- Click “Load unpacked” and select the `dist/` directory

## Usage
- On any webpage, select text. A bubble “Save Highlight?” appears near the selection; click to save.
- Click the extension icon to open the popup and see saved highlights.
- Delete any highlight from the popup.
- For AI summary: open Options and paste your OpenAI API key, then use “Summarize” in the popup.

## Configuration (OpenAI)
- Options page: store your key securely in `chrome.storage.local` on your device.
- This extension calls `https://api.openai.com/v1/chat/completions` with `gpt-4o-mini` by default.
- The key is used only by the background service worker for the summary request.

## Scripts
- `npm run dev` – Run Vite dev server (useful for iterating UI pages like popup/options)
- `npm run build` – Type-check and build the extension into `dist/`
- `npm run zip` – Build and zip `dist/` as `highlight-saver.zip` for distribution

## Architecture & Design Decisions
- **Content script → Background**: The content script is kept self-contained with no shared bundle imports; it posts messages (`save-highlight`) to the background which owns storage.
- **Background responsibilities**: Centralized persistence (`chrome.storage.local`) and the OpenAI fetch call. It replies to messages: `get-highlights`, `save-highlight`, `delete-highlight`, and `summarize`.
- **Popup**: Reads and renders highlights, deletes entries, and triggers summary. Shows errors clearly and times out long requests.
- **Options**: Stores the OpenAI API key using local storage. No backend.
- **MV3 constraints**: Service worker can’t directly interact with pages; messaging is used. Content script UI is isolated and added with a very high `z-index`.

## Security & Privacy
- **Local storage**: Highlights and API key are stored only in the browser via `chrome.storage.local`.
- **Network**: No data leaves the device except when calling OpenAI to create a summary.
- **Permissions**: Minimal set for functionality, with explicit host permission for OpenAI only.

## Performance
- **Tiny content script**: Avoids heavy imports or frameworks in the page context.
- **Light popup/option bundles**: React + Vite outputs are small and cached by Chrome.

## Troubleshooting
- Bubble doesn’t appear on selection
  - Reload the extension and the page.
  - Some sites stop `mouseup` propagation; try selecting and releasing outside the selection area.
  - Cross-origin iframes cannot be injected; try on a different page or in the top document.
- Summarize spins forever
  - Open `chrome://extensions → Details → Service worker → Inspect` and click Summarize; check console for: missing key, 401/429/5xx, or timeouts.
  - Ensure your API key is saved in Options. Try a shorter set of highlights.
- `chrome.storage` undefined
  - You’re running code outside the extension context. Use the Options page or the extension’s DevTools (popup or service worker) to access `chrome.*` APIs.

## Testing (manual)
- Content script: verify selection bubble, saving, and dismiss behavior across a few sites (news/docs/blogs).
- Popup: verify list renders, deletion, links open in new tab.
- Options: save/load the API key; invalid inputs are handled gracefully.
- Background: simulate API errors (401/429), confirm error surfaces in popup.

## Publishing
- Run `npm run zip` to produce `highlight-saver.zip`.
- Upload to the Chrome Web Store dashboard (Manifest V3), add assets, and submit for review.

---

## Professional Frontend Engineering Practices Demonstrated
- **Architecture**: Clear separation of responsibilities (content vs background vs UI) with typed runtime messaging.
- **Type safety**: Strong TypeScript coverage; explicit message shapes and data models.
- **Resilience**: Defensive UI fallbacks, stable content script positioning, timeout handling for long network calls.
- **DX**: Vite build optimized for MV3; scripts for build and packaging; clean project structure.
- **Security**: Minimal permissions, local storage of secrets, no accidental shared chunk imports in content.
- **Maintainability**: Descriptive naming, small focused modules, and straightforward state management.

This project reflects production-grade practices: MV3 compliance, careful bundling, typed messaging, minimal permissions, and user-focused UX that “just works” across the web while remaining private and fast.
