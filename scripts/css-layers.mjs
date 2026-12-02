/**
 * Optional per-family CSS layers, split from src/css/style.css.
 *
 * style.css stays the single, complete stylesheet (unchanged, still exported
 * as `@still-void/ui/style.css`). For an app that uses a fraction of the
 * components, the same rules are also published as contiguous slices under
 * `@still-void/ui/css/<layer>.css`. Each layer starts at one
 * `/* ---------- Section ---------- *\/` marker and runs to the next layer's
 * marker, so importing every layer in LAYER_ORDER reproduces style.css byte
 * for byte (asserted in tests/css-layers.test.ts) and the cascade order the
 * full file relies on is preserved as long as layers are imported in this
 * order.
 */

/** [layer file name, first section marker it starts at] — in style.css order. */
export const LAYERS = [
  ['base', 'base'],
  ['content', 'Header'],
  ['forms', 'Forms'],
  ['controls', 'Button'],
  ['overlays', 'Overlays'],
  ['data', 'Separator'],
  ['app-shell', 'App Sidebar'],
  ['toast', 'Toast'],
  ['motion', 'Reduced motion'],
];

export const LAYER_ORDER = LAYERS.map(([name]) => name);

const marker = (section) => `/* ---------- ${section} ---------- */`;

/** Splits style.css into { [layer]: css }. The file header goes with `base`. */
export function splitStyleCss(css) {
  const starts = LAYERS.map(([name, section], index) => {
    const at = index === 0 ? 0 : css.indexOf(`\n${marker(section)}\n`);
    if (at < 0) throw new Error(`css-layers: section marker "${section}" not found in style.css`);
    return [name, index === 0 ? 0 : at + 1];
  });
  for (let i = 1; i < starts.length; i++) {
    if (starts[i][1] <= starts[i - 1][1]) {
      throw new Error(`css-layers: "${starts[i][0]}" must come after "${starts[i - 1][0]}" in style.css`);
    }
  }
  const layers = {};
  starts.forEach(([name, from], i) => {
    const to = i + 1 < starts.length ? starts[i + 1][1] : css.length;
    layers[name] = css.slice(from, to);
  });
  return layers;
}
