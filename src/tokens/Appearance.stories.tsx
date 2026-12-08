import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Checkbox, FormField } from '../components';

const meta = { title: 'Design Tokens/Appearance' } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const RadiusAndShadow: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 text-caption">
      <div className="rounded-lg border border-border bg-surface p-4">rounded-lg · shadow-none</div>
      <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">rounded-lg · shadow-sm</div>
      <div className="rounded-full border border-border bg-surface p-4">rounded-full · shadow-none</div>
    </div>
  ),
};

export const Focus: Story = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className="flex max-w-sm flex-col items-start gap-4">
      <p className="text-body">Use Tab to see the focus outline on each control.</p>
      <Button>Continue</Button>
      <FormField label="Email address" type="email" />
      <Checkbox label="Remember me" />
    </div>
  ),
};

export const FocusDark: Story = {
  ...Focus,
  globals: { theme: 'dark' },
};
