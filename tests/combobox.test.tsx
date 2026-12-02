import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { Combobox, defaultComboboxLabels, type ComboboxOption } from '../src/react/client';

const ana: ComboboxOption = { value: '1', label: 'Ana Souza', description: 'ana@exemplo.com' };
const bruno: ComboboxOption = { value: '2', label: 'Bruno Lima', disabled: true };
const carla: ComboboxOption = { value: '3', label: 'Carla Nunes' };
const patients = [ana, bruno, carla];

function setup(props: Partial<React.ComponentProps<typeof Combobox>> = {}) {
  const onSearch = props.onSearch ?? vi.fn(async (term: string) => patients.filter((p) => p.label.toLowerCase().includes(term.toLowerCase()) || term === 'all'));
  const onSelect = vi.fn();
  render(<Combobox aria-label="Paciente" debounceMs={0} onSearch={onSearch} onSelect={onSelect} {...props} />);
  const input = screen.getByRole('combobox', { name: 'Paciente' });
  return { input, onSearch, onSelect };
}

async function type(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Combobox', () => {
  test('ARIA wiring: combobox → listbox, collapsed at rest', () => {
    const { input } = setup();
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    const listId = input.getAttribute('aria-controls')!;
    const list = document.getElementById(listId)!;
    expect(list).toHaveAttribute('role', 'listbox');
    expect(list).toHaveAttribute('aria-label', 'Paciente');
    expect(list).toHaveAttribute('hidden');
    expect(input).toHaveClass('sv-field');
    expect(input.parentElement).toHaveClass('sv-combobox');
  });

  test('labelledby is forwarded to the listbox instead of aria-label', () => {
    render(
      <>
        <span id="lbl">Paciente</span>
        <Combobox aria-labelledby="lbl" onSearch={() => []} />
      </>,
    );
    const list = screen.getByRole('listbox', { hidden: true });
    expect(list).toHaveAttribute('aria-labelledby', 'lbl');
    expect(list).not.toHaveAttribute('aria-label');
  });

  test('searches the trimmed term and shows options with descriptions', async () => {
    const { input, onSearch } = setup();
    await type(input, ' an ');
    expect(onSearch).toHaveBeenCalledWith('an', expect.objectContaining({ signal: expect.any(AbortSignal) }));
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['Ana Souzaana@exemplo.com']);
    expect(screen.getByRole('status')).toHaveTextContent('1 result');
    await type(input, 'all');
    expect(screen.getByRole('status')).toHaveTextContent('3 results');
    expect(screen.getByRole('status')).toHaveClass('sv-sr-only');
  });

  test('a short term shows the minLength hint and does not search', async () => {
    const { input, onSearch } = setup({ minLength: 3 });
    await type(input, 'an');
    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Type at least 3 characters');
    expect(screen.getByRole('status')).not.toHaveClass('sv-sr-only');
  });

  test('minLength 1 hint is singular; results label singular', async () => {
    const { input } = setup({ onSearch: () => [ana] });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('status')).toHaveTextContent('Type at least 1 character');
    await type(input, 'a');
    expect(screen.getByRole('status')).toHaveTextContent('1 result');
  });

  test('loading, empty and error states, with translated labels', async () => {
    let resolve!: (v: ComboboxOption[]) => void;
    const onSearch = vi
      .fn()
      .mockImplementationOnce(() => new Promise<ComboboxOption[]>((r) => (resolve = r)))
      .mockImplementationOnce(async () => {
        throw new Error('boom');
      });
    const { input } = setup({
      onSearch,
      labels: { loading: 'Buscando…', empty: 'Nenhum paciente', error: 'Falhou' },
    });
    await type(input, 'zz');
    expect(screen.getByRole('status')).toHaveTextContent('Buscando…');
    await act(async () => resolve([]));
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum paciente');
    await type(input, 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('Falhou');
  });

  test('keyboard: arrows skip disabled options and wrap, Enter picks', async () => {
    const { input, onSelect } = setup();
    await type(input, 'all');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const first = screen.getAllByRole('option')[0]!;
    expect(input).toHaveAttribute('aria-activedescendant', first.id);
    expect(first).toHaveAttribute('aria-selected', 'true');
    expect(first).toHaveAttribute('data-highlighted');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[2]!.id);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input.getAttribute('aria-activedescendant')).toBe(first.id);
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[2]!.id);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenLastCalledWith(carla);
    expect(input).toHaveValue('Carla Nunes');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('Enter on a closed list is left alone (submits the form)', async () => {
    const { input, onSelect } = setup();
    await type(input, 'all');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Escape' });
    const event = fireEvent.keyDown(input, { key: 'Enter' });
    expect(event).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });

  test('ArrowUp with nothing active goes to the last enabled option', async () => {
    const { input } = setup();
    await type(input, 'all');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[2]!.id);
  });

  test('arrows do nothing when every option is disabled; Enter without active is a no-op', async () => {
    const { input, onSelect } = setup({ onSearch: () => [bruno] });
    await type(input, 'b');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).not.toHaveAttribute('aria-activedescendant');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('option'));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('option')).toHaveAttribute('aria-disabled', 'true');
  });

  test('ArrowDown on a closed list reopens it, searching the current term if idle', async () => {
    const { input, onSearch } = setup({ defaultValue: ana });
    expect(input).toHaveValue('Ana Souza');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(onSearch).toHaveBeenCalledWith('Ana Souza', expect.anything());
    expect(input).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  test('click picks an option (mousedown does not blur); editing clears the selection', async () => {
    const { input, onSelect } = setup({ name: 'patientId' });
    const hidden = () => document.querySelector<HTMLInputElement>('input[type=hidden]')!;
    expect(hidden()).toHaveValue('');
    await type(input, 'ana');
    const option = screen.getByRole('option');
    const mouseDown = fireEvent.mouseDown(option);
    expect(mouseDown).toBe(false);
    fireEvent.click(option);
    expect(onSelect).toHaveBeenLastCalledWith(ana);
    expect(hidden()).toHaveValue('1');
    await type(input, 'ana s');
    expect(onSelect).toHaveBeenLastCalledWith(null);
    expect(hidden()).toHaveValue('');
  });

  test('Escape closes, a second Escape clears text and selection', async () => {
    const { input, onSelect } = setup({ defaultValue: ana });
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('');
    expect(onSelect).toHaveBeenLastCalledWith(null);
    await type(input, 'car');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('car');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('');
    expect(onSelect).toHaveBeenCalledTimes(1);
    // Nothing to clear: Escape is left alone.
    const event = fireEvent.keyDown(input, { key: 'Escape' });
    expect(event).toBe(true);
  });

  test('blur closes the list and forwards onBlur/onFocus/onKeyDown', async () => {
    const onBlur = vi.fn();
    const onFocus = vi.fn();
    const onKeyDown = vi.fn((e: React.KeyboardEvent) => {
      if (e.key === 'Enter') e.preventDefault();
    });
    const { input } = setup({ onBlur, onFocus, onKeyDown });
    fireEvent.focus(input);
    expect(onFocus).toHaveBeenCalled();
    await type(input, 'all');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(input, { key: 'Tab' });
    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('controlled value shows the parent selection', () => {
    const { rerender } = render(<Combobox aria-label="P" onSearch={() => []} value={ana} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('Ana Souza');
    rerender(<Combobox aria-label="P" onSearch={() => []} value={carla} />);
    expect(input).toHaveValue('Carla Nunes');
    rerender(<Combobox aria-label="P" onSearch={() => []} value={null} />);
    expect(input).toHaveValue('');
  });

  test('controlled: the parent owns the selection', async () => {
    function Parent({ accept }: { accept: boolean }) {
      const [value, setValue] = useState<ComboboxOption | null>(null);
      return (
        <Combobox
          aria-label="P"
          debounceMs={0}
          value={value}
          onSelect={(o) => accept && setValue(o)}
          onSearch={() => [ana]}
        />
      );
    }
    const { unmount } = render(<Parent accept />);
    let input = screen.getByRole('combobox');
    await type(input, 'ana');
    fireEvent.click(screen.getByRole('option'));
    expect(input).toHaveValue('Ana Souza');
    // Editing after a pick keeps what the user typed while the parent clears.
    await type(input, 'ana s');
    expect(input).toHaveValue('ana s');
    unmount();
    // A parent that rejects the pick keeps `value` null: the field follows it.
    render(<Parent accept={false} />);
    input = screen.getByRole('combobox');
    await type(input, 'ana');
    fireEvent.click(screen.getByRole('option'));
    expect(input).toHaveValue('');
  });

  test('debounces and aborts the previous search', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    let resolveFirst!: (v: ComboboxOption[]) => void;
    const onSearch = vi
      .fn()
      .mockImplementationOnce((_t: string, { signal }: { signal: AbortSignal }) => {
        signals.push(signal);
        return new Promise<ComboboxOption[]>((r) => (resolveFirst = r));
      })
      .mockImplementationOnce((_t: string, { signal }: { signal: AbortSignal }) => {
        signals.push(signal);
        return [carla];
      });
    render(<Combobox aria-label="P" onSearch={onSearch} debounceMs={250} />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.change(input, { target: { value: 'an' } });
    await act(async () => {
      vi.advanceTimersByTime(249);
    });
    expect(onSearch).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenLastCalledWith('an', expect.anything());
    fireEvent.change(input, { target: { value: 'car' } });
    expect(signals[0]!.aborted).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    // The stale first search resolving late must not overwrite the newer result.
    await act(async () => resolveFirst([ana]));
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Carla Nunes']);
  });

  test('a rejected search that was aborted is ignored', async () => {
    let rejectFirst!: (e: Error) => void;
    const onSearch = vi
      .fn()
      .mockImplementationOnce(() => new Promise<ComboboxOption[]>((_r, j) => (rejectFirst = j)))
      .mockImplementationOnce(() => [ana]);
    const { input } = setup({ onSearch });
    await type(input, 'a');
    await type(input, 'an');
    await act(async () => rejectFirst(new Error('aborted')));
    expect(screen.getByRole('status')).toHaveTextContent('1 result');
  });

  test('unmount aborts a pending search', async () => {
    let signal!: AbortSignal;
    const { input } = setup({
      onSearch: (_t, ctx) => {
        signal = ctx.signal;
        return new Promise(() => {});
      },
    });
    await type(input, 'a');
    cleanup();
    expect(signal.aborted).toBe(true);
  });

  test('disabled keeps the list closed; custom id and ref', async () => {
    const ref = createRef<HTMLInputElement>();
    render(<Combobox ref={ref} id="pac" aria-label="P" disabled onSearch={() => patients} debounceMs={0} />);
    const input = screen.getByRole('combobox');
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('id', 'pac');
    expect(input).toHaveAttribute('aria-controls', 'pac-listbox');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('default labels are exported', () => {
    expect(defaultComboboxLabels.loading).toBe('Searching…');
    expect(defaultComboboxLabels.empty).toBe('No results');
    expect(defaultComboboxLabels.error).toBe('Search failed');
  });

  test('wrapperClassName and className land on wrapper and input', () => {
    render(<Combobox aria-label="P" wrapperClassName="w" className="c" onSearch={() => []} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveClass('c');
    expect(input.parentElement).toHaveClass('sv-combobox', 'w');
  });

  test('waitFor sanity: options rendered from a sync onSearch', async () => {
    const { input } = setup({ onSearch: () => patients });
    await type(input, 'x');
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3));
  });
});
