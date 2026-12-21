// Offscreen document used in Chrome, where the background service worker has no DOM.
import browser from 'webextension-polyfill'

import { postProcessSVG } from './postprocess'
import type { ExtensionMessage } from './shared'

browser.runtime.onMessage.addListener((message: unknown): Promise<string> | undefined => {
	const { method, payload } = message as ExtensionMessage
	if (method === 'offscreenPostProcessSVG') {
		return postProcessSVG(payload as string)
	}
	// Not for us, let other listeners (e.g. the service worker) respond.
	return undefined
})
