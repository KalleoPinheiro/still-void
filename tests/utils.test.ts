import { describe, expect, test } from 'vitest';
import { cn } from '../src/lib/utils';

describe('cn', () => {
  test('joins multiple class strings', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  test('drops falsy values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });

  test('passes Tailwind utilities through untouched (no tailwind-merge since 3.6)', () => {
    // Component classes are sv-*, never utilities: there is no component/consumer
    // conflict to resolve, so the consumer's className reaches the DOM as written.
    expect(cn('sv-btn', 'px-2 px-4')).toBe('sv-btn px-2 px-4');
  });

  test('merges conditional object-style class inputs from clsx', () => {
    expect(cn('base', { active: true, hidden: false })).toBe('base active');
  });
});
