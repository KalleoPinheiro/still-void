import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { Icon } from '../../components/ui/icon';
import { cx } from '../../recipes/cx';
import { footer, footerClasses, header, headerClasses, logo, logoClasses } from '../../recipes/shell';
import { safeHref } from '../../lib/safe-href';
import type { LinkComponent, NavItem } from '../../types';

/*
 * Shell components are Server Component safe: no hooks, no browser APIs.
 * Interactivity (theme toggle) is composed in via the `actions` slot —
 * pass <ThemeToggle /> from '@still-void/ui/react/client'.
 */

export interface LogoProps extends ComponentPropsWithoutRef<'a'> {
  label: string;
  href?: string;
  /** Render the link as your router's link component (e.g. `next/link`). Defaults to `<a>`. */
  linkAs?: LinkComponent;
}

export function Logo({ label, href = '/', linkAs = 'a', className, ...rest }: LogoProps) {
  // Widened on purpose: `rest` carries arbitrary <a> attributes, which the
  // narrow LinkComponent contract does not enumerate.
  const LinkAs = linkAs as ElementType;
  return (
    <LinkAs href={safeHref(href)} className={cx(logo(), className)} {...rest}>
      <span className={logoClasses.dot} aria-hidden="true" />
      {label}
    </LinkAs>
  );
}

export interface HeaderProps extends ComponentPropsWithoutRef<'header'> {
  /** Usually a <Logo />. */
  logo?: ReactNode;
  items?: NavItem[];
  /** Right-side slot — theme toggle, search, etc. */
  actions?: ReactNode;
  /** Frosted glass background (default true). */
  glass?: boolean;
  /** Render nav links as your router's link component (e.g. `next/link`). Defaults to `<a>`. */
  linkAs?: LinkComponent;
  /** Accessible name of the mobile menu toggle. Defaults to `"Menu"`. */
  menuLabel?: string;
  /** Accessible name of the `<nav>` landmark. Omitted by default. */
  navLabel?: string;
}

export function Header({
  logo: logoSlot,
  items = [],
  actions,
  glass,
  linkAs: LinkAs = 'a',
  menuLabel = 'Menu',
  navLabel,
  className,
  ...rest
}: HeaderProps) {
  return (
    <header className={cx(header({ glass }), className)} {...rest}>
      {logoSlot}
      {items.length > 0 && (
        // <details> makes the nav collapsible below 640px with zero
        // JavaScript: CSS forces it open above that width (a no-op wrapper),
        // native click-to-toggle handles it below (see DESIGN.md §5).
        <details className={headerClasses.navToggle}>
          <summary className={headerClasses.navSummary} aria-label={menuLabel}>
            <Icon name="menu" />
          </summary>
          <nav className={headerClasses.nav} aria-label={navLabel}>
            {items.map((item) => (
              <LinkAs
                key={item.href}
                href={safeHref(item.href)}
                className={item.active ? headerClasses.linkActive : headerClasses.link}
                aria-current={item.active ? 'page' : undefined}
              >
                {item.label}
              </LinkAs>
            ))}
          </nav>
        </details>
      )}
      {actions && <div className={headerClasses.actions}>{actions}</div>}
    </header>
  );
}

export interface FooterProps extends ComponentPropsWithoutRef<'footer'> {
  author?: string;
  links?: NavItem[];
  children?: ReactNode;
  /** Render footer links as your router's link component (e.g. `next/link`). Defaults to `<a>`. */
  linkAs?: LinkComponent;
}

export function Footer({ author, links = [], children, linkAs: LinkAs = 'a', className, ...rest }: FooterProps) {
  return (
    <footer className={cx(footer(), className)} {...rest}>
      {author && <span>{author}</span>}
      {links.length > 0 && (
        <div className={footerClasses.links}>
          {links.map((link) => (
            <LinkAs key={link.href} href={safeHref(link.href)} className={footerClasses.link}>
              {link.label}
            </LinkAs>
          ))}
        </div>
      )}
      {children}
    </footer>
  );
}
