
import type { Meta, StoryObj } from '@storybook/react-vite';

const colors = [
  { name: 'Primary', token: 'bg-primary' },
  { name: 'Primary Foreground', token: 'bg-primary-foreground' },
  { name: 'Primary Hover', token: 'bg-primary-hover' },
  { name: 'Background', token: 'bg-background' },
  { name: 'Surface', token: 'bg-surface' },
  { name: 'Foreground', token: 'bg-foreground' },
  { name: 'Muted Foreground', token: 'bg-muted' },
  { name: 'Decorative Border', token: 'bg-border' },
  { name: 'Input Border', token: 'bg-input-border' },
  { name: 'Focus Ring', token: 'bg-focus-ring' },
  { name: 'Disabled Background', token: 'bg-disabled' },
  { name: 'Disabled Foreground', token: 'bg-disabled-foreground' },
  { name: 'Success', token: 'bg-success' },
  { name: 'Success Background', token: 'bg-success-light' },
  { name: 'Warning', token: 'bg-warning' },
  { name: 'Warning Background', token: 'bg-warning-light' },
  { name: 'Error', token: 'bg-error' },
  { name: 'Error Background', token: 'bg-error-light' },
  { name: 'Info', token: 'bg-info' },
  { name: 'Info Background', token: 'bg-info-light' },
];

function ColorPalette() {
  return (
    <div className="grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
      {colors.map((color) => (
        <div key={color.name}>
          <div
            className={`h-20 rounded-lg border border-border ${color.token}`}
          />
          <p className="mt-2 text-sm font-medium text-foreground">
            {color.name}
          </p>
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Design Tokens/Colors',
  component: ColorPalette,
} satisfies Meta<typeof ColorPalette>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
