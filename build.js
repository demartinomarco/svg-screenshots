// Builds the extension into dist/chrome and dist/firefox.
// Usage: node build.js [--watch]
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import * as esbuild from 'esbuild'

const watch = process.argv.includes('--watch')
const targets = ['chrome', 'firefox']

/**
 * The manifest in the repository root contains the keys for both browsers.
 * Strip the keys that the respective browser does not understand.
 */
function manifestFor(target, manifest) {
	manifest = structuredClone(manifest)
	manifest.version = process.env.EXTENSION_VERSION ?? manifest.version
	if (target === 'chrome') {
		delete manifest.background.scripts
		delete manifest.browser_specific_settings
		// Chrome service workers have no DOM, inlining resources happens in an offscreen document.
		manifest.permissions.push('offscreen')
	} else {
		// Firefox keeps a DOM-capable event page instead of a service worker.
		delete manifest.background.service_worker
	}
	return manifest
}

async function copyStatic() {
	const manifest = JSON.parse(await readFile('manifest.json', 'utf8'))
	for (const target of targets) {
		const outdir = path.join('dist', target)
		await mkdir(outdir, { recursive: true })
		await writeFile(path.join(outdir, 'manifest.json'), JSON.stringify(manifestFor(target, manifest), null, '\t'))
		await cp('images/icon_128.png', path.join(outdir, 'images/icon_128.png'))
		await cp('images/icon_256.png', path.join(outdir, 'images/icon_256.png'))
		for (const file of ['popup.html', 'popup.css', 'popup-dark.css']) {
			await cp(path.join('src', file), path.join(outdir, file))
		}
		if (target === 'chrome') {
			await cp('src/offscreen.html', path.join(outdir, 'offscreen.html'))
		}
	}
}

const entryPoints = {
	chrome: ['background', 'content', 'popup', 'offscreen'],
	firefox: ['background', 'content', 'popup'],
}

/** @type {esbuild.Plugin} */
const copyStaticPlugin = {
	name: 'copy-static',
	setup(build) {
		build.onEnd(async () => {
			await copyStatic()
		})
	},
}

await rm('dist', { recursive: true, force: true })

const contexts = await Promise.all(
	targets.map(target =>
		esbuild.context({
			entryPoints: entryPoints[target].map(name => `src/${name}.ts`),
			outdir: path.join('dist', target),
			bundle: true,
			// Content scripts injected with scripting.executeScript() must be classic scripts.
			format: 'iife',
			target: ['chrome120', 'firefox140'],
			minify: false,
			sourcemap: false,
			legalComments: 'none',
			logLevel: 'info',
			plugins: [copyStaticPlugin],
		})
	)
)

if (watch) {
	await Promise.all(contexts.map(context => context.watch()))
} else {
	await Promise.all(contexts.map(context => context.rebuild()))
	await Promise.all(contexts.map(context => context.dispose()))
}
