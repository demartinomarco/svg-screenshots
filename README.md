<img src="images/icon_256.png" height="70px" width="70px" align="left" alt="" />

# SVG Screenshots Browser Extension

[![latest release](https://img.shields.io/github/v/release/demartinomarco/svg-screenshots?logo=github)](https://github.com/demartinomarco/svg-screenshots/releases/latest)
[![build status](https://img.shields.io/github/actions/workflow/status/demartinomarco/svg-screenshots/build.yml?branch=main&logo=github)](https://github.com/demartinomarco/svg-screenshots/actions/workflows/build.yml)
[![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4?logo=googlechrome&logoColor=white)](#chrome-and-other-chromium-browsers)
[![Firefox 140+](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#firefox-140-or-newer)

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
It uses the maintained fork of [dom-to-svg](https://github.com/demartinomarco/dom-to-svg), which fixes many rendering bugs.

The extension is not in the browser stores. Download it from the [latest release](https://github.com/demartinomarco/svg-screenshots/releases/latest).

### Chrome (and other Chromium browsers)

1. Download `svg-screenshots-chrome.zip` from the [latest release](https://github.com/demartinomarco/svg-screenshots/releases/latest) and extract it into a folder you keep (Chrome loads the extension from there).
2. Open `chrome://extensions` (`edge://extensions`, `brave://extensions`, …) and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder.

To update, extract the new release into the same folder and click the reload button on the extension card.

### Firefox (140 or newer)

Download `svg-screenshots-firefox.xpi` from the [latest release](https://github.com/demartinomarco/svg-screenshots/releases/latest).

- **Signed release:** open the file in Firefox (or drag it onto a Firefox window) and confirm the installation.
- **Unsigned release:** Firefox only installs signed add-ons permanently. Load it temporarily via `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** (it is removed when Firefox restarts), or, in Firefox Developer Edition, Nightly or ESR, set `xpinstall.signatures.required` to `false` in `about:config` and then open the file.

If the popup shows a notice that access to websites is missing, click **Allow access**. This permission is needed to inline images and fonts from other domains into the SVG.

### Limitations

Browsers don't allow extensions to access internal pages (like `chrome://` or `about:` pages), extension stores and the built-in PDF viewer, so these can't be captured. In Chrome, local files can only be captured after enabling **Allow access to file URLs** in the details of the extension.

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

Releases are created by [semantic-release](https://github.com/semantic-release/semantic-release) when commits with `fix:` or `feat:` (or breaking changes) are pushed to `main`, so commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/) (checked by commitlint).
Each release on GitHub contains the Chrome ZIP and the Firefox XPI.
To get a signed Firefox XPI (free, no store listing), create [AMO API credentials](https://addons.mozilla.org/developers/addon/api/key/) and add them as the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` repository secrets.
