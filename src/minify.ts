import { optimize, type PluginConfig } from 'svgo/browser'

const plugins: PluginConfig[] = [
	'removeDoctype',
	'removeXMLProcInst',
	'removeComments',
	'removeMetadata',
	'removeEditorsNSData',
	'cleanupAttrs',
	'inlineStyles',
	'minifyStyles',
	'convertStyleToAttrs',
	'cleanupIds',
	'removeUselessDefs',
	'cleanupNumericValues',
	'cleanupListOfValues',
	'convertColors',
	'removeUnknownsAndDefaults',
	'removeNonInheritableGroupAttrs',
	'removeUselessStrokeAndFill',
	'removeViewBox',
	'cleanupEnableBackground',
	// Bug: removes <mask>
	// 'removeHiddenElems',
	'removeEmptyText',
	'moveElemsAttrsToGroup',
	'moveGroupAttrsToElems',
	'collapseGroups',
	'convertPathData',
	'convertTransform',
	'convertEllipseToCircle',
	'removeEmptyAttrs',
	'removeEmptyContainers',
	'mergePaths',
	// This currently throws an error
	// 'removeOffCanvasPaths',
	'reusePaths',
	{ name: 'removeAttrs', params: { attrs: ['data-.*', 'class'] } },
	'removeScripts',
	// Bug: when this is run it removes the xlink namespace, but reusePaths adds <use> elements with xlink:href
	// without making sure the namespace exists
	// 'removeUnusedNS',
]

export function minifySvg(svgString: string): string {
	return optimize(svgString, { plugins }).data
}
