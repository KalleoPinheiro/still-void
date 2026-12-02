import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

/**
 * The token-level contrast tests (tests/contrast.test.ts) only prove a pair is
 * safe; this proves style.css actually paints that pair. The 3.5.1 bug was
 * exactly a CSS rule pointing at the surface step (`--sv-accent`,
 * `--sv-danger`) under `color: var(--sv-bg)` while the ink tokens were fine.
 */
const css = readFileSync(resolve(process.cwd(), 'src/css/style.css'), 'utf8');

function ruleBody(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`rule not found: ${selector}`);
  return match[1]!;
}

describe('filled variants paint the ink step under sv-bg text', () => {
  test.each([
    ['.sv-badge', '--sv-accent-ink'],
    ['.sv-badge--destructive', '--sv-danger-ink'],
    ['.sv-btn--destructive', '--sv-danger-ink'],
    ['.sv-btn--accent', '--sv-accent-ink'],
  ])('%s uses var(%s) as background', (selector, token) => {
    const body = ruleBody(selector);
    expect(body).toMatch(new RegExp(`background:\\s*var\\(${token}\\)`));
    expect(body).toMatch(/color:\s*var\(--sv-bg\)/);
  });

  test.each([
    ['.sv-badge--destructive:hover', '--sv-danger-ink'],
    ['.sv-btn--destructive:hover', '--sv-danger-ink'],
    ['.sv-btn--accent:hover', '--sv-accent-ink'],
  ])('%s mixes the ink step toward --sv-text (never toward transparent)', (selector, token) => {
    expect(ruleBody(selector)).toContain(`var(${token}) 90%, var(--sv-text)`);
  });
});
