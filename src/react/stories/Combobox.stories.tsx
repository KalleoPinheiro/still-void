import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Combobox, type ComboboxOption } from '../../components/ui/combobox';
import { Field } from '../../components/ui/field';

const meta: Meta<typeof Combobox> = {
  title: 'shadcn/Combobox',
  component: Combobox,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Combobox>;

const people: ComboboxOption[] = [
  { value: '1', label: 'Ana Souza', description: 'ana@exemplo.com' },
  { value: '2', label: 'Bruno Lima', description: '(11) 99999-0002' },
  { value: '3', label: 'Carla Nunes', description: 'carla@exemplo.com' },
  { value: '4', label: 'Daniel Rocha', description: 'Inativo', disabled: true },
  { value: '5', label: 'Elisa Prado', description: 'elisa@exemplo.com' },
];

/** Stands in for `fetch('/api/patients?search=…', { signal })`. */
function fakeSearch(term: string, { signal }: { signal: AbortSignal }) {
  return new Promise<ComboboxOption[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const t = term.toLowerCase();
      resolve(people.filter((p) => p.label.toLowerCase().includes(t)));
    }, 400);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    });
  });
}

const ptBR = {
  loading: 'Buscando…',
  empty: 'Nenhum paciente encontrado',
  error: 'Não foi possível buscar',
  minLength: (n: number) => `Digite ao menos ${n} letras`,
  results: (n: number) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
};

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Field id="combobox-patient" label="Paciente" description="Busca por nome; a lista vem do servidor.">
        <Combobox onSearch={fakeSearch} minLength={2} labels={ptBR} placeholder="Buscar paciente" name="patientId" />
      </Field>
    </div>
  ),
};

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState<ComboboxOption | null>(people[2] ?? null);
    return (
      <div style={{ maxWidth: 360, display: 'grid', gap: 'var(--sv-space-2)' }}>
        <Field id="combobox-controlled" label="Paciente">
          <Combobox onSearch={fakeSearch} value={value} onSelect={setValue} labels={ptBR} />
        </Field>
        <p style={{ fontSize: 'var(--sv-text-sm)', color: 'var(--sv-text-2)' }}>
          Selecionado: {value ? `${value.label} (${value.value})` : 'nenhum'}
        </p>
      </div>
    );
  },
};
