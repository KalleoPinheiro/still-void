import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { splitStyleCss } from './css-layers.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');

await mkdir(dist, { recursive: true });
await copyFile(path.join(root, 'src/css/theme.css'), path.join(dist, 'theme.css'));
await copyFile(path.join(root, 'src/css/style.css'), path.join(dist, 'style.css'));
await copyFile(path.join(root, 'src/css/tailwind.css'), path.join(dist, 'tailwind.css'));
// Opt-in only: shadcn-overrides.css applies box-shadow: none !important to
// bare button/input/select/textarea selectors, so it is copied and given a
// subpath export but never imported by theme.css or style.css.
await copyFile(
  path.join(root, 'src/css/shadcn-overrides.css'),
  path.join(dist, 'shadcn-overrides.css'),
);

// Optional per-family layers (see scripts/css-layers.mjs). style.css above
// stays the complete stylesheet.
const layers = splitStyleCss(await readFile(path.join(root, 'src/css/style.css'), 'utf8'));
await mkdir(path.join(dist, 'css'), { recursive: true });
for (const [name, css] of Object.entries(layers)) {
  await writeFile(path.join(dist, 'css', `${name}.css`), css);
}
console.log('CSS copied to dist/');
