/**
 * Postbuild: wrap the CJS client bundle in the web loader registration,
 * mirroring the shipped @deepseek-ai/dsh-client-ui-* bundles:
 *
 *   window.__ModuleLoader__.load({
 *     id: "<pkg-name>",
 *     factory: (require) => { <cjs bundle>; return module.exports; }
 *   });
 *
 * Reads lib/client.cjs (tsdown cjs output) and writes lib/client.js.
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '..', '..')
const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
const inputPath = resolve(root, 'lib', 'client.cjs')
const outputPath = resolve(root, 'lib', 'client.js')

let bundle = await readFile(inputPath, 'utf8')
// The cjs preamble ("use strict"; var module...) stays inside the factory;
// only strip a leading BOM if present.
bundle = bundle.replace(/^\uFEFF/, '')

const indent = (text) =>
  text
    .split('\n')
    .map((line) => (line.length ? `\t${line}` : line))
    .join('\n')

const wrapped = `window.__ModuleLoader__.load({
\tid: ${JSON.stringify(pkg.name)},
\tfactory: (require) => {
\t\tvar module = { exports: {} };
\t\tvar exports = module.exports;
${indent(bundle)}
\t\treturn module.exports;
\t}
});
`

await writeFile(outputPath, wrapped, 'utf8')
await rm(inputPath, { force: true })
console.log(`wrapped client bundle -> ${outputPath} (${wrapped.length} bytes)`)
