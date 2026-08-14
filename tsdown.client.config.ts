import { defineConfig } from 'tsdown'

// Client half: CJS bundle (require-based, no top-level import/export).
// The web loader executes this file as a classic <script>, so the postbuild
// step (scripts/wrap-client.mjs) wraps it in
//   window.__ModuleLoader__.load({ id, factory: (require) => { ... } })
// exactly like the shipped @deepseek-ai/dsh-client-ui-* bundles.
export default defineConfig({
  entry: {
    client: 'src/client/index.tsx',
  },
  format: ['cjs'],
  outDir: 'lib',
  outExtensions: () => ({ js: '.cjs', dts: '.d.ts' }),
  target: 'es2022',
  dts: true,
  clean: false,
  deps: {
    neverBundle: [/^@deepseek-ai\//, 'react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
  },
})
