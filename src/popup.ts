import browser, { type Runtime } from 'webextension-polyfill'

import { applyDefaults, type CaptureArea, type CapturePayload, type ExtensionMessage, SETTINGS_KEYS } from './shared'
import { assert, logErrors, once } from './util'

document.addEventListener('DOMContentLoaded', logErrors(main))

const createCaptureButtonHandler =
	(area: CaptureArea): (() => void) =>
	async () => {
		try {
			console.log('Executing content script in tab')
			const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true })
			console.log('activeTab', activeTab)
			if (!activeTab?.id) {
				return
			}
			const started = once(
				browser.runtime.onMessage,
				(message: unknown, sender: Runtime.MessageSender) =>
					(message as ExtensionMessage).method === 'started' && sender.tab?.id === activeTab.id
			)
			await browser.scripting.executeScript({
				target: { tabId: activeTab.id },
				files: ['content.js'],
			})
			const captureMessage: ExtensionMessage = {
				method: 'capture',
				payload: { area } satisfies CapturePayload,
			}
			console.log('Waiting for content page to start capturing')
			await started
			console.log('Received started message, sending capture message', captureMessage)
			await browser.tabs.sendMessage(activeTab.id, captureMessage)
			window.close()
		} catch (error) {
			console.error(error)
			const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true }).catch(() => [])
			alert(getCaptureErrorMessage(error, activeTab?.url))
		}
	}

/**
 * Explains errors that occur when the content script can't be injected into the page.
 */
function getCaptureErrorMessage(error: unknown, url: string | undefined): string {
	const message = error instanceof Error ? error.message : String(error)
	if (url?.startsWith('file:') && /Cannot access/i.test(message)) {
		return (
			'SVG Screenshots cannot access local files. ' +
			'To capture them, enable "Allow access to file URLs" in the details of the extension.'
		)
	}
	if (/Missing host permission|Cannot access|cannot be scripted|extensions gallery|Cannot script/i.test(message)) {
		return (
			'SVG Screenshots cannot capture this page. ' +
			'Browsers do not allow extensions to access internal pages, extension stores and ' +
			'the built-in PDF viewer.' +
			`\n\n(${message})`
		)
	}
	return message
}

const HOST_PERMISSIONS = { origins: ['<all_urls>'] }

/**
 * Host permissions can be withheld or revoked by the user (Firefox makes this easy in MV3).
 * Without them the content script still works through activeTab, but cross-origin resources cannot be inlined.
 */
async function setupPermissionNotice(): Promise<void> {
	const notice = document.querySelector<HTMLElement>('#permission-notice')!
	notice.hidden = await browser.permissions.contains(HOST_PERMISSIONS)
	document.querySelector<HTMLButtonElement>('#grant-permission-btn')!.addEventListener(
		'click',
		logErrors(async () => {
			// Must be called synchronously in the click handler to count as a user action.
			const granted = await browser.permissions.request(HOST_PERMISSIONS)
			notice.hidden = granted
		})
	)
}

async function main(): Promise<void> {
	await setupPermissionNotice()

	document
		.querySelector<HTMLButtonElement>('#capture-area-btn')!
		.addEventListener('click', createCaptureButtonHandler('captureArea'))
	document
		.querySelector<HTMLButtonElement>('#capture-viewport-btn')!
		.addEventListener('click', createCaptureButtonHandler('captureViewport'))

	const optionsForm = document.forms.namedItem('options')!

	// Set initial settings in the DOM
	const settings = applyDefaults(await browser.storage.sync.get([...SETTINGS_KEYS]))
	for (const key of SETTINGS_KEYS) {
		const value = settings[key]
		const element = optionsForm.elements.namedItem(key)
		assert(element, `Expected ${key} to exist in options form`)
		if (typeof value === 'boolean') {
			assert(element instanceof HTMLInputElement && element.type === 'checkbox', 'Expected element to be checkbox')
			const checkbox = element
			checkbox.checked = value
		} else if (typeof value === 'string') {
			assert(element instanceof RadioNodeList, 'Expected element to be RadioNodeList')
			element.value = value
		}
	}
	// Sync form changes to settings
	optionsForm.addEventListener(
		'change',
		logErrors(async ({ target }) => {
			if (!(target instanceof HTMLInputElement)) {
				return
			}
			if (target.type === 'checkbox') {
				await browser.storage.sync.set({ [target.name]: target.checked })
			} else if (target.type === 'radio') {
				await browser.storage.sync.set({ [target.name]: target.value })
			} else {
				throw new Error(`Unexpected form element ${target.type}`)
			}
		})
	)
}
