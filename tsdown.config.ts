import { defineConfig } from 'tsdown'

// Host half: plain ESM entry (imported by the profile's Cordis loader).
export default defineConfig({
  entry: {
    index: 'src/index.ts',
  },
  format: ['esm'],
  outDir: 'lib',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
  target: 'es2022',
  dts: true,
  clean: true,
  deps: {
    neverBundle: [/^@deepseek-ai\//],
  },
})
