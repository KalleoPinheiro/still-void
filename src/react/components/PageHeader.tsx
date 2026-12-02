import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cx } from '../../recipes/cx';

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  title: ReactNode;
  /** Supporting line under the title. */
  description?: ReactNode;
  /** Badge next to the title (e.g. a status). */
  badge?: ReactNode;
  /**
   * Wide badge: always on its own line below 40rem, beside the title from
   * 40rem up. Decided by viewport width (CSS), never by text measurement, so
   * it doesn't jump when the web font arrives.
   */
  stackBadge?: boolean;
  /** Above the title (e.g. a back link). */
  leading?: ReactNode;
  /** The screen's primary actions: below the title on narrow screens, to the right from 40rem. */
  actions?: ReactNode;
  /** Heading element for the title. Default `h1`. */
  headingLevel?: 'h1' | 'h2' | 'h3';
}

/**
 * Screen header for app pages: one heading, optional supporting text, badge
 * and actions. Mobile first — stacked, side by side from 40rem. Server-safe.
 */
export function PageHeader({
  title,
  description,
  badge,
  stackBadge = false,
  leading,
  actions,
  headingLevel: Heading = 'h1',
  className,
  ...rest
}: PageHeaderProps) {
  return (
    <header className={cx('sv-page-header', className)} {...rest}>
      <div className="sv-page-header__main">
        {leading ? <div className="sv-page-header__leading">{leading}</div> : null}
        <div className={cx('sv-page-header__title-row', stackBadge && 'sv-page-header__title-row--stack')}>
          <Heading className="sv-page-header__title">{title}</Heading>
          {badge ? <div className="sv-page-header__badge">{badge}</div> : null}
        </div>
        {description ? <div className="sv-page-header__description">{description}</div> : null}
      </div>
      {actions ? <div className="sv-page-header__actions">{actions}</div> : null}
    </header>
  );
}
