<img src="images/icon_256.png" height="70px" width="70px" align="left" alt="" />

# SVG Screenshots Browser Extension

[![build status](https://img.shields.io/github/actions/workflow/status/demartinomarco/svg-screenshots/build.yml?branch=main&logo=github)](https://github.com/demartinomarco/svg-screenshots/actions/workflows/build.yml)
![license: MIT](https://img.shields.io/github/license/demartinomarco/svg-screenshots)

Browser extension to take semantic, scalable, accessible screenshots of websites, as SVG - as simple as taking a PNG screenshot.

## Why use this?

SVG screenshots offer various benefits over normal PNG screenshots, while keeping the good parts:

- **🖼 Flexible**: Freely select the region of the website you want to capture or capture the whole page.
- **💢 Scalable graphics**: Screenshots never get pixelated when zooming in.
- **📝 Semantic**: Text can still be selected and copied to clipboard.
- **🦻 Accessible**: SVG is annotated with ARIA attributes and can be read by screen readers.
- **🖥 Paste into design tools**: SVGs will work in design tools like Illustrator, Figma, Sketch etc.
- **🔗 Interactive**: Links are still clickable.
- **📦 Self-contained**: Inlines external resources like images, fonts, etc.
- **📸 Static**: Styles and layout are recorded at the time of snapshot and will not change.
- **🗜 Small**: Depending on the content, SVGs can be magnitudes smaller than PNGs and compress loslessly.
- **🛡 Secure**: The SVG will not run any JavaScript.

## Install

This is a maintained fork of [felixfbecker/svg-screenshots](https://github.com/felixfbecker/svg-screenshots), updated to Manifest V3 so it keeps working in current versions of Chrome and Firefox.
It is distributed through [GitHub releases](https://github.com/demartinomarco/svg-screenshots/releases).

### Chrome (and other Chromium browsers)

1. Download `svg-screenshots-chrome.zip` from the [latest release](https://github.com/demartinomarco/svg-screenshots/releases/latest) and extract it.
2. Open `chrome://extensions` and enable **Developer mode** (top right).
3. Click **Load unpacked** and select the extracted folder.

To update, extract the new release into the same folder and click the reload button on the extension card.

### Firefox (140 or newer)

Download `svg-screenshots-firefox.xpi` from the [latest release](https://github.com/demartinomarco/svg-screenshots/releases/latest) and open it in Firefox (or drag it onto a Firefox window).

If the release XPI is unsigned, Firefox will refuse a permanent install. In that case, load it temporarily via `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** (it is removed when Firefox restarts).

If Firefox shows a notice in the popup that access to websites is missing, click **Allow access**. This permission is needed to inline images and fonts from other domains into the SVG.

## Examples

These full-page SVG screenshots were taken with the browser extension:

![Google](examples/google.svg)

![Hacker News](examples/hackernews.svg)

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run build      # builds dist/chrome and dist/firefox
npm run watch      # rebuilds on file changes
npm run typecheck && npm run eslint && npm run prettier
npm run lint:firefox
```

Load `dist/chrome` via **Load unpacked** in `chrome://extensions`, or `dist/firefox/manifest.json` via `about:debugging` in Firefox.
`npm run firefox:start` / `npm run chrome:start` launch a browser with the extension loaded.

The two builds only differ in their manifest: Chrome uses a background service worker and an [offscreen document](https://developer.chrome.com/docs/extensions/reference/api/offscreen) for the DOM work of inlining resources, Firefox uses a background event page that has a DOM.

### Test builds

Every push builds the extension in [GitHub Actions](https://github.com/demartinomarco/svg-screenshots/actions/workflows/build.yml). Open a run and download `svg-screenshots-chrome.zip` or `svg-screenshots-firefox.xpi` from the links in its summary (you need to be signed in to GitHub).

### Releasing

Pushing to the `release` branch runs [semantic-release](https://github.com/semantic-release/semantic-release), which creates a GitHub release with the Chrome ZIP and the Firefox XPI.
To get a signed Firefox XPI (free, no store listing), create [AMO API credentials](https://addons.mozilla.org/developers/addon/api/key/) and add them as the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` repository secrets.
