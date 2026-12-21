import browser, { type Runtime } from 'webextension-polyfill'

import { postProcessSVG } from './postprocess'
import type { ExtensionMessage } from './shared'

browser.runtime.onMessage.addListener(
	(message: unknown, sender: Runtime.MessageSender): Promise<unknown> | undefined => {
		const { method, payload } = message as ExtensionMessage
		switch (method) {
			// Disable action while a page is capturing
			case 'started': {
				return browser.action.disable(sender.tab!.id)
			}
			case 'finished': {
				return browser.action.enable(sender.tab!.id)
			}
			case 'postProcessSVG': {
				return postProcessSVGInDOM(payload as string)
			}
		}
		return undefined
	}
)

/**
 * Inlines resources into the SVG. This needs a DOM (DOMParser, getComputedStyle) and needs to run in a privileged
 * extension context so that cross-origin images and fonts can be fetched with the extension's host permissions.
 *
 * - Firefox runs the background script in an event page, which has a DOM.
 * - Chrome runs it in a service worker without a DOM, so the work is delegated to an offscreen document.
 */
async function postProcessSVGInDOM(svg: string): Promise<string> {
	if (typeof DOMParser !== 'undefined') {
		return postProcessSVG(svg)
	}
	await ensureOffscreenDocument()
	return browser.runtime.sendMessage({ method: 'offscreenPostProcessSVG', payload: svg } satisfies ExtensionMessage)
}

const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html'
let creatingOffscreenDocument: Promise<void> | undefined

async function ensureOffscreenDocument(): Promise<void> {
	const contexts = await chrome.runtime.getContexts({
		contextTypes: ['OFFSCREEN_DOCUMENT'],
		documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)],
	})
	if (contexts.length > 0) {
		return
	}
	// Avoid racing createDocument() calls if multiple captures run at the same time.
	creatingOffscreenDocument ??= chrome.offscreen
		.createDocument({
			url: OFFSCREEN_DOCUMENT_PATH,
			reasons: ['DOM_PARSER'],
			justification: 'Parse the captured SVG and inline its images and fonts',
		})
		.finally(() => {
			creatingOffscreenDocument = undefined
		})
	await creatingOffscreenDocument
}
