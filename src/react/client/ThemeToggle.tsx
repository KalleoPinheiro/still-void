import type { ComponentPropsWithoutRef } from 'react';
import { cx } from '../../recipes/cx';
import { useTheme } from './ThemeProvider';

/**
 * Every string ThemeToggle renders. Defaults are the pre-3.6 English text;
 * pass translations (a plain object, so it works from a Server Component).
 */
export interface ThemeToggleLabels {
  /** Visible text while the current theme is dark. Default `"Light"`. */
  light?: string;
  /** Visible text while the current theme is light. Default `"Dark"`. */
  dark?: string;
  /** Accessible name while dark. Default `"Switch to light theme"`. */
  switchToLight?: string;
  /** Accessible name while light. Default `"Switch to dark theme"`. */
  switchToDark?: string;
}

export const defaultThemeToggleLabels: Required<ThemeToggleLabels> = {
  light: 'Light',
  dark: 'Dark',
  switchToLight: 'Switch to light theme',
  switchToDark: 'Switch to dark theme',
};

export interface ThemeToggleProps extends ComponentPropsWithoutRef<'button'> {
  labels?: ThemeToggleLabels;
}

/**
 * Dark/light toggle. Compose into <Header actions={...} />. A consumer
 * `onClick` runs before the toggle (call `event.preventDefault()` to skip it),
 * so persisting the choice elsewhere no longer means re-implementing this.
 */
export function ThemeToggle({ className, labels, onClick, children, ...rest }: ThemeToggleProps) {
  const { mode, toggleMode } = useTheme();
  const text = { ...defaultThemeToggleLabels, ...labels };
  const isDark = mode === 'dark';
  return (
    <button
      type="button"
      className={cx('sv-header__link', className)}
      aria-label={isDark ? text.switchToLight : text.switchToDark}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleMode();
      }}
    >
      {children ?? (isDark ? text.light : text.dark)}
    </button>
  );
}
