import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '../../components/ui/field';
import { Input } from '../../components/ui/input';
import { NativeSelect } from '../../components/ui/native-select';
import { Textarea } from '../../components/ui/textarea';

const meta: Meta<typeof Field> = {
  title: 'shadcn/Field',
  component: Field,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Field>;

export const Default: Story = {
  render: () => (
    <Field id="story-email" label="E-mail" description="Usado só para entrar na conta.">
      <Input type="email" placeholder="voce@exemplo.com" />
    </Field>
  ),
};

export const WithError: Story = {
  render: () => (
    <Field id="story-name" label="Nome" required error="Informe o nome completo.">
      <Input defaultValue="K" />
    </Field>
  ),
};

export const Form: Story = {
  name: 'Form — every field control',
  render: () => (
    <form style={{ display: 'grid', gap: 'var(--sv-space-6)', maxWidth: 420 }}>
      <Field id="story-f-name" label="Nome" required>
        <Input />
      </Field>
      <Field id="story-f-role" label="Função" description="Define o que a pessoa vê no painel.">
        <NativeSelect defaultValue="staff">
          <option value="staff">Equipe</option>
          <option value="admin">Administração</option>
        </NativeSelect>
      </Field>
      <Field id="story-f-notes" label="Observações" error="Máximo de 500 caracteres.">
        <Textarea defaultValue="…" />
      </Field>
    </form>
  ),
};
