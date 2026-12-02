import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextLink } from '../../components/ui/text-link';

const meta: Meta<typeof TextLink> = {
  title: 'shadcn/TextLink',
  component: TextLink,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof TextLink>;

export const Default: Story = {
  args: { href: '#', children: 'Ver agenda' },
};

export const InSentence: Story = {
  render: () => (
    <p style={{ fontSize: 'var(--sv-text-base)', color: 'var(--sv-text-2)' }}>
      Leia a <TextLink href="#">política de privacidade</TextLink> antes de continuar.
    </p>
  ),
};

/** `asChild` merges `.sv-link` onto your router's link — a plain `<a>` stands in for `next/link` here. */
export const AsChild: Story = {
  render: () => (
    <TextLink asChild>
      <a href="#sobre">Sobre</a>
    </TextLink>
  ),
};
