/**
 * Tree-shaking guard for the built ESM output.
 *
 * Bundles a one-line consumer for each probe — `import { X } from
 * '@still-void/ui/<entry>'` — the way an application bundler would (package
 * resolved through node_modules, so `exports` and `sideEffects` apply) and
 * fails when a probe drags in a dependency it has no reason to touch or blows
 * its size budget. Up to 3.5.1 every entry shipped as one pre-bundled file and
 * `ThemeToggle` alone cost ~169 KB minified, Radix Select/Dropdown/Dialog
 * included.
 *
 * Run after `npm run build`. Sizes are minified, React kept external.
 */
import { build } from 'esbuild';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** [export, entry, max minified bytes, packages that must NOT be bundled] */
const probes = [
  ['ThemeToggle', 'react/client', 8_000, ['@radix-ui/', 'tailwind-merge']],
  ['ThemeProvider', 'react/client', 8_000, ['@radix-ui/', 'tailwind-merge']],
  ['useMediaQuery', 'react/client', 4_000, ['@radix-ui/', 'tailwind-merge']],
  ['CopyButton', 'react/client', 12_000, ['@radix-ui/']],
  ['Tooltip', 'react/client', 120_000, ['@radix-ui/react-select', '@radix-ui/react-dropdown-menu', '@radix-ui/react-dialog']],
  ['Dialog', 'react/client', 120_000, ['@radix-ui/react-select', '@radix-ui/react-dropdown-menu', '@radix-ui/react-toast']],
  ['Button', 'react', 6_000, ['@radix-ui/', 'tailwind-merge']],
  ['cx', 'react', 1_000, ['tailwind-merge', '@heroicons/']],
  ['colors', 'react', 2_000, ['tailwind-merge', '@heroicons/']],
];

const work = await mkdtemp(path.join(tmpdir(), 'sv-treeshake-'));
let failed = false;
try {
  await mkdir(path.join(work, 'node_modules', '@still-void'), { recursive: true });
  await symlink(root, path.join(work, 'node_modules', '@still-void', 'ui'), 'dir');
  const rows = [];
  for (const [name, entry, budget, forbidden] of probes) {
    const file = path.join(work, `${name}.js`);
    await writeFile(file, `import { ${name} } from '@still-void/ui/${entry}';\nconsole.log(${name});\n`);
    const result = await build({
      entryPoints: [file],
      absWorkingDir: work,
      bundle: true,
      minify: true,
      format: 'esm',
      platform: 'browser',
      write: false,
      metafile: true,
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      logLevel: 'silent',
    });
    const code = result.outputFiles[0].contents;
    // Inputs that actually contributed bytes — `metafile.inputs` also lists
    // modules esbuild parsed and then shook out entirely.
    const [output] = Object.values(result.metafile.outputs);
    const inputs = Object.entries(output.inputs)
      .filter(([, info]) => info.bytesInOutput > 0)
      .map(([input]) => input);
    const leaked = forbidden.filter((pkg) => inputs.some((i) => i.includes(`node_modules/${pkg}`)));
    const over = code.length > budget;
    if (leaked.length || over) failed = true;
    rows.push({
      probe: `${name} (${entry})`,
      min: code.length,
      gzip: gzipSync(code, { level: 9 }).length,
      budget,
      status: leaked.length ? `FAIL pulls ${leaked.join(', ')}` : over ? 'FAIL over budget' : 'ok',
    });
  }
  console.table(rows);
} finally {
  await rm(work, { recursive: true, force: true });
}
if (failed) {
  console.error('Tree-shaking check failed — see the table above.');
  process.exit(1);
}
