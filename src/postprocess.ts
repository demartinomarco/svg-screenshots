import { inlineResources } from 'dom-to-svg'

/**
 * Inlines external resources (images, fonts) of the given SVG as data: URLs.
 * Must run in an extension page with a DOM (Firefox background page or Chrome offscreen document).
 */
export async function postProcessSVG(svg: string): Promise<string> {
	const svgDocument = new DOMParser().parseFromString(svg, 'image/svg+xml')
	const svgRootElement = svgDocument.documentElement as Element as SVGSVGElement
	// Append to DOM so SVG elements are attached to a window/have defaultView, so window.getComputedStyle() works
	// This is safe, the generated SVG contains no JavaScript and even if it did, the extension page CSP disallows any external or inline scripts.
	document.body.prepend(svgRootElement)
	try {
		await inlineResources(svgRootElement)
	} finally {
		svgRootElement.remove()
	}
	return new XMLSerializer().serializeToString(svgRootElement)
}
