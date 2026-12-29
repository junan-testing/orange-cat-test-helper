# Orange Cat Test Helper

A sleeping orange cat floats in the corner of your page, breathing softly. Click it and it stretches, stands up and paces along the top edge of the tester toolbox panel: one-click account switching across test environments, copy login credentials, request interception, and everyday testing utilities. All data stays local.

## Preview

![Panel home, cat pacing along the top edge](docs/images/panel-home.png)

Panel home: current domain, matched rule and account on top, copy-credentials row below, then the tool grid. Screenshot taken in the local mock environment; the version number shown is from when it was captured.

| Action recording | Performance quick test |
| --- | --- |
| ![Action recording](docs/images/action-recording.png) | ![Performance quick test](docs/images/performance.png) |
| Record a flow into a step list (passwords as placeholders), export Markdown or a Playwright script. | How fast the page loads and which request is slowest, with a copyable summary. |

## Quick start

1. Download this repo (or unzip the Release package).
2. Open `chrome://extensions` (or `edge://extensions`), enable Developer mode.
3. Click "Load unpacked" and select the repo root (where `manifest.json` lives).
4. Open any page and click the cat icon in the toolbar; click the floating cat to open the panel — the cat paces along the panel's top edge and walks back to sleep when you close it or start recording (can be disabled in Settings).
5. Follow the onboarding: add a domain rule (e.g. `test*.example.com`), log in, save an account snapshot, then switch in one click.

Local acceptance environment: `node mock/server.js`, then visit http://test1.localhost:8080 (see mock/README.md).

## Features

The panel has two groups: 11 common tools and 9 advanced tools, plus a "copy login credentials" row under the environment bar.

Common:

- Account switching via wildcard domain rules; cookie (incl. HttpOnly) + selected storage snapshot, cookie domain rewritten across environments; username/password autofill; production domains blocked by default.
- Copy login credentials as Cookie header, Bearer, cURL, Postman environment JSON, Playwright storageState, or JMeter headers (masked by default).
- Request interception: modify headers, redirect, block; response mocking via fetch/XHR hooks.
- JSON formatter with search (highlight, count, previous/next, clear), diff/JWT/codec and JSONPath/regex/text-diff/cron tabs, date & timestamp tools.
- Screenshot: QQ-style editor — drag to select or click to snap to a page element, 8-handle resize/move/arrow-key nudge, magnifier with pixel color (Alt+click copies it); annotations: rectangle/ellipse/arrow/pen/highlighter/mosaic/text (type in place, size/color/background, drag/double-click edit/paste text)/numbered marks, colors and widths, undo/redo; OCR text extraction, pin-to-screen, save/copy, full-screen and long-image stitching. Cannot capture the browser chrome or cross-origin iframes; pins live only on the current page; unsupported OCR is reported with a workaround; fixed elements may repeat in long images.
- Element locator and form filling are click-to-use: no instruction page in the way. Click-to-copy locator; random valid test-data form filling with a translucent bubble next to the cat while filling, fading out about 2 seconds after it finishes.
- Custom shortcut links with `{host}`/`{env}` templates, copy error environment info, export web tables to CSV/Markdown with source confirmation.
- 11 built-in AI testing skill templates with usage guides: copy prompt, download SKILL.md, or follow the workflow. No API key needed; the extension does not run AI.

Advanced (v0.2.0):

- Permission patrol: visit the current page/API with each saved account snapshot and summarize accessible / forbidden / not-logged-in per account, restoring the original account afterwards. Verdicts are based on status codes/page markers and are for reference only.
- Request replay: record page requests (method/URL/status/duration) and resend one with edited URL/headers/body. Only page JS requests (fetch/XMLHttpRequest) made after recording is enabled are captured.
- Error collection: JS errors, unhandled promise rejections, resource load failures, and failed requests, listed and copyable.
- Environment switching: jump the current page to another environment (e.g. test1 ↔ test2) via domain rules, keeping path and query.
- API comparison: request the same API in two environments and diff status/body. Cross-origin requests are subject to browser CORS; targets without CORS headers will fail with a clear message.
- Action recording: record clicks/inputs/navigation into copyable steps; password inputs are stored as placeholders only, never in plain text.
- Performance quick test: how fast the page opens and which request is slowest, in plain words (load time, slowest request, request count, page size), with a slowest-first ranking and a copyable summary.
- Dead-link check: scan page links and images for 404 links, broken images, and empty/missing alt text; or scan the whole site same-origin page by page (BFS, up to 50 pages), with each issue labeled by page and link position, progress shown and stoppable.
- Account expiry: warn when a saved account snapshot is about to expire or has expired, at most once per account per day.

- Every feature's in-panel help is kept short: one-line purpose, at most 3 steps, one note.
- Light/dark/system themes, offline help and onboarding, config import/export (redacted by default).

## Privacy

Data is stored only in `chrome.storage.local`. No upload, no sync, no telemetry. Host permissions are requested per rule; unauthorized domains are never injected or read. See PRIVACY.md.

## Development

Vanilla JS, Manifest V3, no build step. `npm test`, `npm run check`, `npm run mock`.

Icons follow the Iconsax Linear style under the Iconsax Free License (see docs/).

## License

MIT
