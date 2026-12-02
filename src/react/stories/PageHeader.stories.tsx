import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { TextLink } from '../../components/ui/text-link';
import { PageHeader } from '../components/PageHeader';

const meta: Meta<typeof PageHeader> = {
  title: 'Shell/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: 'Pacientes',
    description: 'Pacientes ativos da clínica, em ordem alfabética.',
    actions: <Button variant="primary">Novo paciente</Button>,
  },
};

export const WithBadgeAndBackLink: Story = {
  args: {
    leading: <TextLink href="#pacientes">← Pacientes</TextLink>,
    title: 'Ana Souza',
    badge: <Badge variant="secondary">Ativa</Badge>,
    description: 'ana@exemplo.com · (11) 99999-0001',
    actions: (
      <>
        <Button variant="outline">Editar</Button>
        <Button variant="primary">Nova consulta</Button>
      </>
    ),
  },
};

/** A wide badge drops below the title under 40rem — by viewport width, never by text measurement. */
export const StackedBadge: Story = {
  args: {
    title: 'Maria Aparecida dos Santos Oliveira',
    stackBadge: true,
    badge: <Badge variant="outline">Cadastro completo</Badge>,
  },
};
