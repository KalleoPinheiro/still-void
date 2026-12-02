import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { Footer, Header, Logo, PostCard, FeaturedPostCard, TextLink, safeHref } from '../src/react';
import { PaginationLink } from '../src/components/ui/pagination';

const css = (file: string) => readFileSync(resolve(process.cwd(), 'src/css', file), 'utf-8');
const rule = (source: string, selector: string) => {
  const at = source.indexOf(`${selector} {`);
  if (at === -1) throw new Error(`no rule for ${selector}`);
  return source.slice(at, source.indexOf('}', at));
};
const declarations = (body: string) =>
  Object.fromEntries(
    [...body.matchAll(/^\s*(--[\w-]+|[a-z-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2]!.trim()]),
  );

afterEach(cleanup);

describe('safeHref', () => {
  test.each([
    ['javascript:alert(1)'],
    ['JavaScript:alert(1)'],
    ['  javascript:alert(1)'],
    ['java\tscript:alert(1)'],
    ['java\nscript:alert(1)'],
    ['\u0000javascript:alert(1)'],
    ['vbscript:msgbox(1)'],
    ['data:text/html,<script>alert(1)</script>'],
  ])('blocks %j', (href) => {
    expect(safeHref(href)).toBe('#');
  });

  test.each([
    ['/posts/a'],
    ['posts/a'],
    ['#intro'],
    ['?page=2'],
    ['https://example.com'],
    ['http://example.com'],
    ['mailto:a@b.c'],
    ['tel:+5511999999999'],
    ['//cdn.example.com/x'],
    ['/javascript:not-a-scheme'],
    [''],
  ])('passes %j through', (href) => {
    expect(safeHref(href)).toBe(href);
  });

  test('undefined stays undefined', () => {
    expect(safeHref(undefined)).toBeUndefined();
  });
});

describe('link-rendering components sanitize href', () => {
  const evil = 'javascript:alert(1)';

  test('Logo, Header items, Footer links', () => {
    render(
      <>
        <Logo label="logo" href={evil} />
        <Header items={[{ label: 'nav', href: evil }]} />
        <Footer author="K" links={[{ label: 'foot', href: evil }]} />
      </>,
    );
    for (const name of ['logo', 'nav', 'foot']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '#');
    }
  });

  test('PostCard and FeaturedPostCard titles', () => {
    const post = { title: 'Post', href: evil, date: '2026-01-01', excerpt: 'x' };
    render(
      <>
        <PostCard post={post} />
        <FeaturedPostCard post={{ ...post, title: 'Featured' }} />
      </>,
    );
    expect(screen.getByRole('link', { name: 'Post' })).toHaveAttribute('href', '#');
    expect(screen.getByRole('link', { name: 'Featured' })).toHaveAttribute('href', '#');
  });

  test('TextLink (plain and asChild) and PaginationLink', () => {
    render(
      <>
        <TextLink href={evil}>plain</TextLink>
        <TextLink asChild href={evil}>
          <a>child</a>
        </TextLink>
        <TextLink>no href</TextLink>
        <PaginationLink href={evil}>2</PaginationLink>
      </>,
    );
    expect(screen.getByRole('link', { name: 'plain' })).toHaveAttribute('href', '#');
    expect(screen.getByRole('link', { name: 'child' })).toHaveAttribute('href', '#');
    expect(screen.getByText('no href')).not.toHaveAttribute('href');
    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('href', '#');
  });

  test('safe hrefs are untouched', () => {
    render(<TextLink href="/sobre">ok</TextLink>);
    expect(screen.getByRole('link', { name: 'ok' })).toHaveAttribute('href', '/sobre');
  });
});

describe('typography follows DESIGN.md', () => {
  const style = css('style.css');

  test('CardTitle is the Title step: Sora 600, 1.375rem, line-height 1.3', () => {
    const d = declarations(rule(style, '.sv-card__title'));
    expect(d['font-family']).toBe('var(--sv-font-display)');
    expect(d['font-size']).toBe('var(--sv-text-xl)');
    expect(d['font-weight']).toBe('600');
    expect(d['line-height']).toBe('1.3');
  });

  test('Hero eyebrow is the Label step: Manrope 600, 0.75rem, 0.08em, uppercase', () => {
    const d = declarations(rule(style, '.sv-hero__eyebrow'));
    expect(d['font-family']).toBe('var(--sv-font-body)');
    expect(d['font-size']).toBe('var(--sv-text-xs)');
    expect(d['font-weight']).toBe('600');
    expect(d['letter-spacing']).toBe('0.08em');
    expect(d['text-transform']).toBe('uppercase');
  });
});

describe('date/time fields fit their container', () => {
  const style = css('style.css');
  const selector =
    ".sv-field:is([type='date'], [type='time'], [type='datetime-local'], [type='month'], [type='week'])";

  test('min-width 0 and max-width 100%', () => {
    const d = declarations(rule(style, selector));
    expect(d['min-width']).toBe('0');
    expect(d['max-width']).toBe('100%');
  });

  test('iOS drops the native appearance and aligns the value to start', () => {
    const block = style.slice(style.indexOf('@supports (-webkit-touch-callout: none)'));
    expect(declarations(rule(block, selector)).appearance).toBe('none');
    expect(declarations(rule(block, '.sv-field::-webkit-date-and-time-value'))['text-align']).toBe('start');
  });
});

describe('shadcn-overrides.css wins by layer order, not !important', () => {
  const overrides = css('shadcn-overrides.css');
  const code = overrides.replace(/\/\*[\s\S]*?\*\//g, '');

  test('no !important left', () => {
    expect(code).not.toMatch(/!important/);
  });

  test('sv-overrides is declared after Tailwind v4 layers, before its block', () => {
    const statement = code.indexOf('@layer theme, base, components, utilities, sv-overrides;');
    expect(statement).toBeGreaterThan(-1);
    expect(code.indexOf('@layer sv-overrides {')).toBeGreaterThan(statement);
    expect(code).not.toMatch(/@layer components\s*\{/);
  });

  test('still strips box-shadow everywhere it did', () => {
    expect(code.match(/box-shadow: none;/g)?.length).toBe(12);
  });
});

describe('theme.css', () => {
  const theme = css('theme.css');
  const code = theme.replace(/\/\*[\s\S]*?\*\//g, '');

  test('a nested data-theme="dark" island repeats every dark color token of :root', () => {
    const root = declarations(rule(code, ':root'));
    const island = declarations(rule(code, "[data-theme='dark']"));
    const colorTokens = [
      '--sv-bg', '--sv-bg-elev', '--sv-surface', '--sv-surface-2', '--sv-border',
      '--sv-border-strong', '--sv-control-border', '--sv-text', '--sv-text-2', '--sv-text-3',
    ];
    for (const token of colorTokens) expect(island[token], token).toBe(root[token]);
    // Ink tokens re-point to the surface colors (dark ink === surface color).
    for (const hue of ['cyan', 'violet', 'mint', 'amber']) {
      expect(island[`--sv-accent-${hue}-ink`]).toBe(`var(--sv-accent-${hue})`);
    }
    for (const state of ['danger', 'success', 'info', 'warning']) {
      expect(island[`--sv-${state}-ink`]).toBe(`var(--sv-${state})`);
    }
    expect(island['--sv-accent-ink']).toBe('var(--sv-accent)');
    expect(island['color-scheme']).toBe('dark');
  });

  test('the island block comes after the light block, so a nested dark wins over a light root', () => {
    expect(code.indexOf("[data-theme='dark']")).toBeGreaterThan(code.indexOf("[data-theme='light']"));
  });

  test('a nested island re-sets its text color', () => {
    expect(declarations(rule(code, '[data-theme]:not(:root)')).color).toBe('var(--sv-text)');
  });

  test('.sv-gradient-border lives in the components layer, with the v4 layer order declared first', () => {
    const statement = code.indexOf('@layer theme, base, components, utilities;');
    const block = code.indexOf('@layer components {');
    expect(statement).toBeGreaterThan(-1);
    expect(block).toBeGreaterThan(statement);
    const gradient = code.indexOf('.sv-gradient-border {');
    expect(gradient).toBeGreaterThan(block);
    // And nothing else was pulled into the layer.
    const layerBody = code.slice(block, code.indexOf('\n}\n', block));
    expect(layerBody).not.toMatch(/sv-card-hover|sv-glass|sv-skeleton/);
  });
});

describe('Storybook catalog text', () => {
  test('Introduction no longer promises a bare framework-agnostic entry', () => {
    const intro = readFileSync(resolve(process.cwd(), 'src/react/stories/Introduction.mdx'), 'utf-8');
    expect(intro).not.toMatch(/exported from `@still-void\/ui` \(no `\/react` entry\)/);
    expect(intro).not.toMatch(/playground\/index\.html/);
  });
});

describe('PageHeader', () => {
  test('renders heading, badge, leading, description and actions in sv-page-header slots', async () => {
    const { PageHeader } = await import('../src/react');
    const { container } = render(
      <PageHeader
        title="Pacientes"
        description="Todos os pacientes ativos."
        badge={<span>12</span>}
        leading={<a href="/">Voltar</a>}
        actions={<button type="button">Novo</button>}
        className="extra"
        data-testid="ph"
      />,
    );
    const header = screen.getByTestId('ph');
    expect(header.tagName).toBe('HEADER');
    expect(header).toHaveClass('sv-page-header', 'extra');
    expect(screen.getByRole('heading', { level: 1, name: 'Pacientes' })).toHaveClass('sv-page-header__title');
    expect(container.querySelector('.sv-page-header__badge')).toHaveTextContent('12');
    expect(container.querySelector('.sv-page-header__leading')).toHaveTextContent('Voltar');
    expect(container.querySelector('.sv-page-header__description')).toHaveTextContent('Todos os pacientes ativos.');
    expect(container.querySelector('.sv-page-header__actions')).toHaveTextContent('Novo');
    expect(container.querySelector('.sv-page-header__title-row')).not.toHaveClass('sv-page-header__title-row--stack');
  });

  test('minimal: only the title; stackBadge and headingLevel', async () => {
    const { PageHeader } = await import('../src/react');
    const { container, rerender } = render(<PageHeader title="Só título" />);
    for (const slot of ['leading', 'badge', 'description', 'actions']) {
      expect(container.querySelector(`.sv-page-header__${slot}`)).toBeNull();
    }
    rerender(<PageHeader title="Seção" headingLevel="h2" stackBadge badge="x" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Seção' })).toBeInTheDocument();
    expect(container.querySelector('.sv-page-header__title-row')).toHaveClass('sv-page-header__title-row--stack');
  });

  test('CSS: stacked by default, row from 40rem, title on the Headline step', () => {
    const style = css('style.css');
    expect(declarations(rule(style, '.sv-page-header'))['flex-direction']).toBe('column');
    const wide = style.slice(style.indexOf('@media (width >= 40rem)'));
    expect(declarations(rule(wide, '.sv-page-header'))['flex-direction']).toBe('row');
    const title = declarations(rule(style, '.sv-page-header__title'));
    expect(title['font-family']).toBe('var(--sv-font-display)');
    expect(title['font-size']).toBe('var(--sv-text-2xl)');
    expect(title['line-height']).toBe('1.15');
  });
});
