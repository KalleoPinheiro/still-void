import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { forwardRef, useState, type ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Badge } from '../src/components/ui/badge';
import { Button } from '../src/components/ui/button';
import { ChartLegend, ChartLine } from '../src/components/ui/chart';
import { Field } from '../src/components/ui/field';
import { Input } from '../src/components/ui/input';
import { Pagination } from '../src/components/ui/pagination';
import { Select, SelectTrigger, SelectValue } from '../src/components/ui/select';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '../src/components/ui/table';
import { TextLink } from '../src/components/ui/text-link';
import { Dialog, DialogContent, DialogTitle } from '../src/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from '../src/components/ui/alert-dialog';
import { BottomSheet, BottomSheetContent, BottomSheetTitle } from '../src/components/ui/bottom-sheet';
import { useRestoreFocus } from '../src/components/ui/restore-focus';
import { FeaturedPostCard, Hero, PostCard } from '../src/react/components/Content';
import { Footer, Header, Logo } from '../src/react/components/Shell';
import { ThemeProvider } from '../src/react/client/ThemeProvider';
import { ThemeToggle } from '../src/react/client/ThemeToggle';
import { ReadingProgress } from '../src/react/client/ReadingProgress';
import { TableOfContents } from '../src/react/client/TableOfContents';
import { SidebarPanel, SidebarProvider } from '../src/react/client/SidebarProvider';
import type { LinkComponentProps } from '../src/types';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

/** Stand-in for next/link: a component, not 'a', that marks what it rendered. */
const RouterLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(function RouterLink(props, ref) {
  return <a ref={ref} data-router="true" {...props} />;
});

describe('asChild / linkAs composition', () => {
  test('Button asChild merges sv-btn classes onto the child link', () => {
    render(
      <Button asChild variant="outline" size="sm">
        <RouterLink href="/x">Go</RouterLink>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).toHaveAttribute('data-router', 'true');
    expect(link).toHaveClass('sv-btn', 'sv-btn--outline', 'sv-btn--sm');
    expect(document.querySelector('button')).toBeNull();
  });

  test('Button variant="primary" is an alias of accent', () => {
    render(<Button variant="primary">Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('sv-btn', 'sv-btn--accent');
  });

  test('Badge asChild merges sv-badge onto the child', () => {
    render(
      <Badge asChild variant="secondary">
        <a href="/tag">tag</a>
      </Badge>,
    );
    expect(screen.getByRole('link')).toHaveClass('sv-badge', 'sv-badge--secondary');
  });

  test('TextLink renders an sv-link anchor, or merges onto a child with asChild', () => {
    render(
      <>
        <TextLink href="/a" className="extra">A</TextLink>
        <TextLink asChild>
          <RouterLink href="/b">B</RouterLink>
        </TextLink>
      </>,
    );
    expect(screen.getByRole('link', { name: 'A' })).toHaveClass('sv-link', 'extra');
    const b = screen.getByRole('link', { name: 'B' });
    expect(b).toHaveClass('sv-link');
    expect(b).toHaveAttribute('data-router', 'true');
  });

  test('Logo, Header, Footer, PostCard and FeaturedPostCard render links through linkAs', () => {
    const post = { title: 'Post', href: '/p', excerpt: 'e' };
    render(
      <>
        <Logo label="k." linkAs={RouterLink} />
        <Header items={[{ label: 'Home', href: '/', active: true }]} linkAs={RouterLink} menuLabel="Abrir menu" navLabel="Principal" />
        <Footer links={[{ label: 'RSS', href: '/rss.xml' }]} linkAs={RouterLink} />
        <PostCard post={post} linkAs={RouterLink} meta={<span>meta própria</span>} />
        <FeaturedPostCard post={{ ...post, href: '/f', title: 'Featured' }} linkAs={RouterLink} eyebrow={<span>★ Em destaque</span>} />
      </>,
    );
    for (const name of ['k.', 'Home', 'RSS', 'Post', 'Featured']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('data-router', 'true');
    }
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('meta própria')).toBeInTheDocument();
    expect(screen.getByText('★ Em destaque')).toBeInTheDocument();
    expect(document.querySelector('summary')).toHaveAttribute('aria-label', 'Abrir menu');
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
  });

  test('Hero accepts inline markup in eyebrow, title and description', () => {
    render(
      <Hero
        eyebrow={<><span data-testid="dot" /> blog</>}
        title={<>Notas que <span>quase</span> funcionam</>}
        description={<em>devagar</em>}
      />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Notas que quase funcionam');
    expect(screen.getByTestId('dot')).toBeInTheDocument();
    expect(screen.getByText('devagar').tagName).toBe('EM');
  });
});

describe('Field', () => {
  test('wires label, description, error, aria-invalid and required', () => {
    render(
      <Field id="email" label="E-mail" description="Só para login" error="Obrigatório" required className="extra">
        <Input type="email" aria-describedby="external" />
      </Field>,
    );
    const input = screen.getByLabelText(/E-mail/);
    expect(input).toHaveAttribute('id', 'email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeRequired();
    expect(input.getAttribute('aria-describedby')).toBe('external email-description email-error');
    expect(document.getElementById('email-description')).toHaveTextContent('Só para login');
    expect(document.getElementById('email-error')).toHaveClass('sv-field-message--error');
    expect(document.querySelector('.sv-form-field')).toHaveClass('extra');
    expect(document.querySelector('.sv-label__required')).toHaveAttribute('aria-hidden', 'true');
  });

  test('takes the id from the control and leaves aria untouched without messages', () => {
    render(
      <Field label="Nome">
        <Input id="nome" />
      </Field>,
    );
    const input = screen.getByLabelText('Nome');
    expect(input).toHaveAttribute('id', 'nome');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toBeRequired();
    expect(document.querySelector('.sv-label__required')).toBeNull();
  });

  test('keeps a control-level aria-invalid when there is no error, and treats empty errors as none', () => {
    render(
      <Field id="x" label="X" error="">
        <Input aria-invalid="true" />
      </Field>,
    );
    expect(screen.getByLabelText('X')).toHaveAttribute('aria-invalid', 'true');
    expect(document.getElementById('x-error')).toBeNull();
  });

  test('throws without an id or with a non-element child', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Field label="X"><Input /></Field>)).toThrow(/needs an `id`/);
    expect(() =>
      render(
        <Field id="x" label="X">
          <>
            <Input />
          </>
        </Field>,
      ),
    ).toThrow(/exactly one form control/);
    expect(() => render(<Field id="x" label="X">{'text' as unknown as React.ReactElement}</Field>)).toThrow(
      /exactly one form control/,
    );
  });

  test('is server-renderable', () => {
    const html = renderToString(
      <Field id="s" label="S">
        <Input />
      </Field>,
    );
    expect(html).toContain('for="s"');
  });
});

describe('Select trigger', () => {
  test('carries the left-aligned trigger modifier', () => {
    render(
      <Select>
        <SelectTrigger aria-label="Pick">
          <SelectValue placeholder="Escolha" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveClass('sv-field', 'sv-field--trigger');
  });
});

describe('ChartLine and ChartLegend', () => {
  const points = [
    { x: 0, y: 10 },
    { x: 10, y: 5 },
  ];

  test('without markers or label it is still a bare polyline', () => {
    const { container } = render(<svg><ChartLine points={points} color="red" /></svg>);
    const line = container.querySelector('polyline')!;
    expect(line.parentElement!.tagName).toBe('svg');
    expect(line).toHaveAttribute('stroke-width', '2');
    expect(line).not.toHaveAttribute('stroke-dasharray');
  });

  test('markers, custom stroke, dash presets and label', () => {
    const { container } = render(
      <svg>
        <ChartLine points={points} color="red" markers strokeWidth={3} dash="dashed" label="PUSH" />
        <ChartLine points={points} color="blue" markers={5} dash="dotted" />
        <ChartLine points={points} color="green" dash="2 2" label="Dor" />
      </svg>,
    );
    const groups = container.querySelectorAll('g.sv-chart__series');
    expect(groups).toHaveLength(3);
    expect(groups[0]!.querySelector('title')).toHaveTextContent('PUSH');
    expect(groups[0]!.querySelector('polyline')).toHaveAttribute('stroke-dasharray', '6 4');
    expect(groups[0]!.querySelector('polyline')).toHaveAttribute('stroke-width', '3');
    expect(groups[0]!.querySelectorAll('circle.sv-chart__marker')).toHaveLength(2);
    expect(groups[0]!.querySelector('circle')).toHaveAttribute('r', '3');
    expect(groups[1]!.querySelector('circle')).toHaveAttribute('r', '5');
    expect(groups[1]!.querySelector('polyline')).toHaveAttribute('stroke-dasharray', '1 4');
    expect(groups[1]!.querySelector('title')).toBeNull();
    expect(groups[2]!.querySelector('polyline')).toHaveAttribute('stroke-dasharray', '2 2');
    expect(groups[2]!.querySelectorAll('circle')).toHaveLength(0);
  });

  test('legend is a list with decorative swatches', () => {
    render(
      <ChartLegend
        className="extra"
        items={[
          { label: 'PUSH', color: 'var(--sv-accent-ink)' },
          { label: 'Dor', color: 'red', dashed: true },
          { label: 'Volume', color: 'blue', kind: 'bar' },
        ]}
      />,
    );
    const list = screen.getByRole('list');
    expect(list).toHaveClass('sv-chart-legend', 'extra');
    const swatches = list.querySelectorAll('.sv-chart-legend__swatch');
    expect(swatches[0]).toHaveAttribute('aria-hidden', 'true');
    expect((swatches[0] as HTMLElement).style.getPropertyValue('--sv-series-color')).toBe('var(--sv-accent-ink)');
    expect(swatches[1]).toHaveClass('sv-chart-legend__swatch--dashed');
    expect(swatches[2]).toHaveClass('sv-chart-legend__swatch--bar');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('Table roles survive stacked display', () => {
  test('every element carries its explicit table role; consumer role still wins', () => {
    render(
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead scope="col">Idade</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableHead scope="row">Ana</TableHead>
            <TableCell label="Idade">30</TableCell>
          </TableRow>
          <TableRow role="presentation">
            <TableHead scope="rowgroup">G</TableHead>
          </TableRow>
        </TableBody>
        <TableFooter />
      </Table>,
    );
    expect(document.querySelector('table')).toHaveAttribute('role', 'table');
    expect(document.querySelectorAll('[role="rowgroup"]')).toHaveLength(3);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getAllByRole('rowheader')).toHaveLength(2);
    expect(screen.getByRole('cell')).toHaveTextContent('30');
    expect(document.querySelector('tr[role="presentation"]')).not.toBeNull();
  });
});

describe('i18n labels', () => {
  test('Pagination label, blank falls back to the default', () => {
    render(
      <>
        <Pagination label="Paginação" />
        <Pagination label="  " />
      </>,
    );
    expect(screen.getByRole('navigation', { name: 'Paginação' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'pagination' })).toBeInTheDocument();
  });

  test('ReadingProgress and TableOfContents labels', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    render(
      <>
        <ReadingProgress announce label="Progresso de leitura" />
        <TableOfContents items={[{ id: 'a', label: 'A' }]} label="Nesta página" />
      </>,
    );
    expect(screen.getByRole('progressbar', { name: 'Progresso de leitura' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Nesta página' })).toBeInTheDocument();
  });

  test('SidebarPanel closeLabel names the drawer close button', () => {
    render(
      <SidebarProvider defaultOpen>
        <SidebarPanel closeLabel="Fechar menu">nav</SidebarPanel>
      </SidebarProvider>,
    );
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('type', 'button');
  });

  test('ThemeToggle labels, children and a composed onClick', () => {
    const onClick = vi.fn();
    render(
      <ThemeProvider defaultMode="dark">
        <ThemeToggle
          labels={{ light: 'Tema claro', dark: 'Tema escuro', switchToLight: 'Usar tema claro', switchToDark: 'Usar tema escuro' }}
          onClick={onClick}
        />
      </ThemeProvider>,
    );
    const button = screen.getByRole('button', { name: 'Usar tema claro' });
    expect(button).toHaveTextContent('Tema claro');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Usar tema escuro' })).toHaveTextContent('Tema escuro');
  });

  test('ThemeToggle: preventDefault in onClick skips the toggle; children replace the text', () => {
    render(
      <ThemeProvider defaultMode="dark">
        <ThemeToggle onClick={(event) => event.preventDefault()}>
          <span>ícone</span>
        </ThemeToggle>
      </ThemeProvider>,
    );
    const button = screen.getByRole('button', { name: 'Switch to light theme' });
    expect(button).toHaveTextContent('ícone');
    fireEvent.click(button);
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});

describe('modal family restores focus to the opener', () => {
  async function flush() {
    // Radix FocusScope restores focus in a setTimeout(0) after unmount.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
  }

  function Harness({
    kind,
    onCloseAutoFocus,
    removeOpener = false,
  }: {
    kind: 'dialog' | 'alert' | 'sheet';
    onCloseAutoFocus?: (e: Event) => void;
    removeOpener?: boolean;
  }) {
    const [open, setOpen] = useState(false);
    let content: ReactNode = null;
    if (open && kind === 'dialog') {
      content = (
        <Dialog open onOpenChange={setOpen}>
          <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
            <DialogTitle>T</DialogTitle>
            <button onClick={() => setOpen(false)}>unmount</button>
          </DialogContent>
        </Dialog>
      );
    }
    if (open && kind === 'alert') {
      content = (
        <AlertDialog open onOpenChange={setOpen}>
          <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
            <AlertDialogTitle>T</AlertDialogTitle>
            <button onClick={() => setOpen(false)}>unmount</button>
          </AlertDialogContent>
        </AlertDialog>
      );
    }
    if (open && kind === 'sheet') {
      content = (
        <BottomSheet open onOpenChange={setOpen}>
          <BottomSheetContent onCloseAutoFocus={onCloseAutoFocus}>
            <BottomSheetTitle>T</BottomSheetTitle>
            <button onClick={() => setOpen(false)}>unmount</button>
          </BottomSheetContent>
        </BottomSheet>
      );
    }
    return (
      <>
        {open && removeOpener ? null : <button onClick={() => setOpen(true)}>opener</button>}
        <button>other</button>
        {content}
      </>
    );
  }

  for (const kind of ['dialog', 'alert', 'sheet'] as const) {
    test(`${kind}: focus returns to the opener when the content unmounts without a Trigger`, async () => {
      render(<Harness kind={kind} />);
      const opener = screen.getByRole('button', { name: 'opener' });
      opener.focus();
      fireEvent.click(opener);
      await flush();
      fireEvent.click(screen.getByRole('button', { name: 'unmount' }));
      await flush();
      expect(document.activeElement).toBe(opener);
    });
  }

  test('a consumer onCloseAutoFocus that prevents default keeps control', async () => {
    const handler = vi.fn((e: Event) => e.preventDefault());
    render(<Harness kind="dialog" onCloseAutoFocus={handler} />);
    const opener = screen.getByRole('button', { name: 'opener' });
    opener.focus();
    fireEvent.click(opener);
    await flush();
    screen.getByRole('button', { name: 'other', hidden: true }).focus();
    fireEvent.click(screen.getByRole('button', { name: 'unmount' }));
    await flush();
    expect(handler).toHaveBeenCalled();
    expect(document.activeElement).not.toBe(opener);
  });

  test('an opener no longer in the document falls back to Radix', async () => {
    render(<Harness kind="dialog" removeOpener />);
    const opener = screen.getByRole('button', { name: 'opener' });
    opener.focus();
    fireEvent.click(opener);
    await flush();
    expect(opener.isConnected).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'unmount' }));
    await flush();
    expect(document.activeElement).not.toBe(opener);
  });

  test('nothing focused (body) records no opener', () => {
    (document.activeElement as HTMLElement | null)?.blur();
    let handler: ((e: Event) => void) | undefined;
    function Probe() {
      handler = useRestoreFocus(undefined);
      return null;
    }
    render(<Probe />);
    const event = new Event('x', { cancelable: true });
    handler!(event);
    expect(event.defaultPrevented).toBe(false);
  });

  test('server render (no document) records no opener', () => {
    function Probe() {
      useRestoreFocus(undefined);
      return <span>ok</span>;
    }
    vi.stubGlobal('document', undefined);
    expect(renderToString(<Probe />)).toContain('ok');
  });
});
