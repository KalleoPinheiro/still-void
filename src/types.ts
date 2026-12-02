import type { AriaAttributes, ElementType, ReactNode } from 'react';
import type { AccentName } from './tokens/colors';
import type { CategoryName } from './tokens/categories';

/** Data shape consumed by PostCard / FeaturedPostCard. The library never ships mock data. */
export interface PostSummary {
  title: string;
  href: string;
  excerpt?: string;
  date?: string;
  readMinutes?: number;
  category?: {
    label: string;
    /** Accent token name, known category, or any CSS color. */
    color?: AccentName | CategoryName | (string & {});
  };
}

export interface TocItem {
  id: string;
  label: string;
  depth?: 2 | 3;
}

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

/** Props every link the library renders passes to `linkAs`. */
export interface LinkComponentProps {
  href: string;
  className?: string;
  children?: ReactNode;
  'aria-current'?: AriaAttributes['aria-current'];
}

/**
 * The element or component a library link renders as. Defaults to `'a'`; pass
 * your router's link (`next/link`'s `Link`, react-router's `Link`…) to get
 * client-side navigation and prefetch without re-implementing the component.
 * A component reference — not a function prop — so it works from a Server
 * Component too.
 */
export type LinkComponent = ElementType<LinkComponentProps>;
