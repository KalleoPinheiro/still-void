import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../../components/ui/input';

const meta: Meta<typeof Input> = {
  title: 'shadcn/Input',
  component: Input,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    type: 'text',
    placeholder: 'Enter text...',
  },
};

export const Email: Story = {
  args: {
    type: 'email',
    placeholder: 'user@example.com',
  },
};

export const Password: Story = {
  args: {
    type: 'password',
    placeholder: 'Enter password',
  },
};

export const Number: Story = {
  args: {
    type: 'number',
    placeholder: '0',
  },
};

export const Search: Story = {
  args: {
    type: 'search',
    placeholder: 'Search...',
  },
};

export const WithValue: Story = {
  args: {
    type: 'text',
    defaultValue: 'Filled input',
  },
};

export const Disabled: Story = {
  args: {
    type: 'text',
    placeholder: 'Disabled input',
    disabled: true,
  },
};

export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
      <div>
        <label htmlFor="input-all-text" style={{ display: 'block', marginBottom: '0.5rem' }}>Text</label>
        <Input id="input-all-text" type="text" placeholder="Text input" />
      </div>
      <div>
        <label htmlFor="input-all-email" style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
        <Input id="input-all-email" type="email" placeholder="user@example.com" />
      </div>
      <div>
        <label htmlFor="input-all-password" style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
        <Input id="input-all-password" type="password" placeholder="Password" />
      </div>
      <div>
        <label htmlFor="input-all-number" style={{ display: 'block', marginBottom: '0.5rem' }}>Number</label>
        <Input id="input-all-number" type="number" placeholder="0" />
      </div>
    </div>
  ),
};

export const FocusState: Story = {
  args: {
    type: 'text',
    placeholder: 'Focus this input (2px accent-ink outline)',
    autoFocus: true,
  },
};
