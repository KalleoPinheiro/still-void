import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
// @ts-expect-error — plain .mjs build helper, no type declarations
import { LAYERS, LAYER_ORDER, splitStyleCss } from '../scripts/css-layers.mjs';

const css = readFileSync(resolve(process.cwd(), 'src/css/style.css'), 'utf8');
const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
  exports: Record<string, unknown>;
  scripts: Record<string, string>;
};

describe('optional CSS layers', () => {
  const layers = splitStyleCss(css) as Record<string, string>;

  test('importing every layer in order reproduces style.css byte for byte', () => {
    expect(LAYER_ORDER.map((name: string) => layers[name]).join('')).toBe(css);
  });

  test('every layer is non-empty and starts at its section marker', () => {
    for (const [name, section] of LAYERS as Array<[string, string]>) {
      expect(layers[name]!.length, name).toBeGreaterThan(0);
      if (name !== 'base') expect(layers[name]!.startsWith(`/* ---------- ${section} ---------- */`), name).toBe(true);
    }
  });

  test('family boundaries land where the docs say', () => {
    expect(layers.forms).toContain('.sv-form-field');
    expect(layers.controls).toContain('.sv-btn {');
    expect(layers.overlays).toContain('.sv-dialog {');
    expect(layers.data).toContain('.sv-chart {');
    expect(layers['app-shell']).toContain('.sv-app-shell {');
    expect(layers.toast).toContain('.sv-toast__viewport');
    expect(layers.motion).toContain('prefers-reduced-motion');
  });

  test('each layer has an export subpath and is excluded from attw like the other stylesheets', () => {
    for (const name of LAYER_ORDER as string[]) {
      expect(packageJson.exports[`./css/${name}.css`]).toBe(`./dist/css/${name}.css`);
      expect(packageJson.scripts['lint:package']).toContain(`css/${name}.css`);
    }
  });

  test('a missing or out-of-order marker fails the build loudly', () => {
    expect(() => splitStyleCss(css.replace('/* ---------- Toast ---------- */', '/* toast */'))).toThrow(/Toast/);
    const swapped = css
      .replace('/* ---------- Forms ---------- */', '/* ---------- __F__ ---------- */')
      .replace('/* ---------- Button ---------- */', '/* ---------- Forms ---------- */')
      .replace('/* ---------- __F__ ---------- */', '/* ---------- Button ---------- */');
    expect(() => splitStyleCss(swapped)).toThrow(/must come after/);
  });
});
