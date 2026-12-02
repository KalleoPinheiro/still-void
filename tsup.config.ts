import { build as esbuild } from 'esbuild';
import path from 'node:path';
import { defineConfig, type Options } from 'tsup';

/**
 * Two public entries, two module formats.
 *
 * ESM (what every bundler — Next.js, Vite, webpack — resolves through the
 * `import` condition) is built with **one esbuild entry per first-party
 * module** plus code splitting. Each source module therefore lands in its own
 * output chunk, and the bundler can drop the chunks a consumer never imports:
 * `import { ThemeToggle } from '@still-void/ui/react/client'` no longer drags
 * Select, DropdownMenu, Dialog, Toast and their Radix dependencies along.
 * Up to 3.5.1 each entry was a single pre-bundled file (`splitting: false`);
 * esbuild cannot tree-shake inside such a file because `forwardRef(...)` calls
 * and `X.displayName = ...` assignments look like side effects, so importing
 * one component cost ~169 KB minified (~53 KB gzip) from the client entry.
 *
 * The per-module entry stubs live under `_modules/` and are not part of the
 * `exports` map — consumers can only reach the two documented subpaths.
 *
 * CJS keeps the single-file bundle: CommonJS consumers do not tree-shake, and
 * one file is the safest shape for `require`.
 *
 * `'use client'` is prepended to every client ESM output (entry, stubs and
 * chunks): everything reachable from `./react/client` is a Client Component
 * module, and each chunk carrying the directive keeps the boundary intact no
 * matter which chunk a bundler enters through.
 */

const EXTERNAL = ['react', 'react-dom', 'react/jsx-runtime'];
const USE_CLIENT = "'use client';";

/** Every first-party module reachable from `entry`, keyed by its output name. */
async function moduleEntries(entry: string): Promise<Record<string, string>> {
  const result = await esbuild({
    entryPoints: [entry],
    bundle: true,
    write: false,
    metafile: true,
    packages: 'external',
    format: 'esm',
    logLevel: 'silent',
  });
  const entries: Record<string, string> = {};
  for (const input of Object.keys(result.metafile.inputs)) {
    if (!input.startsWith('src/') || input === entry) continue;
    const name = input.replace(/^src\//, '').replace(/\.(tsx?|jsx?)$/, '');
    entries[`_modules/${name}`] = input;
  }
  return entries;
}

const shared: Options = {
  dts: true,
  sourcemap: true,
  clean: false, // `npm run build` wipes dist/ once, before both configs run in parallel
  external: EXTERNAL,
};

export default defineConfig(async (): Promise<Options[]> => {
  const serverEntry = 'src/react/index.ts';
  const clientEntry = 'src/react/client/index.ts';
  const [serverModules, clientModules] = await Promise.all([
    moduleEntries(serverEntry),
    moduleEntries(clientEntry),
  ]);

  return [
    // ── ESM, module-preserving ────────────────────────────────────────────
    {
      ...shared,
      format: ['esm'],
      outDir: path.join('dist', 'react'),
      entry: { index: serverEntry, ...serverModules },
      dts: { entry: { index: serverEntry } },
      splitting: true,
    },
    {
      ...shared,
      format: ['esm'],
      outDir: path.join('dist', 'react', 'client'),
      entry: { index: clientEntry, ...clientModules },
      dts: { entry: { index: clientEntry } },
      splitting: true,
      // Next.js App Router: everything in this entry is a Client Component.
      banner: { js: USE_CLIENT },
    },
    // ── CJS, single file per entry ────────────────────────────────────────
    {
      ...shared,
      format: ['cjs'],
      outDir: path.join('dist', 'react'),
      entry: { index: serverEntry },
      splitting: false,
    },
    {
      ...shared,
      format: ['cjs'],
      outDir: path.join('dist', 'react', 'client'),
      entry: { index: clientEntry },
      splitting: false,
      banner: { js: USE_CLIENT },
    },
  ];
});
