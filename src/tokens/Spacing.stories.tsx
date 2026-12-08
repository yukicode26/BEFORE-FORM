
import type { Meta, StoryObj } from '@storybook/react-vite';

const spacings = [
  { name: '1', className: 'w-1', pixels: '4px' },
  { name: '2', className: 'w-2', pixels: '8px' },
  { name: '4', className: 'w-4', pixels: '16px' },
  { name: '6', className: 'w-6', pixels: '24px' },
  { name: '8', className: 'w-8', pixels: '32px' },
  { name: '12', className: 'w-12', pixels: '48px' },
];

function SpacingScale() {
  return (
    <div className="flex flex-col gap-5">
      {spacings.map((spacing) => (
        <div key={spacing.name} className="flex items-center gap-4">
          <span className="w-12 text-sm text-foreground">
            {spacing.name}
          </span>

          <div
            className={`h-6 rounded-sm bg-primary ${spacing.className}`}
          />

          <span className="text-sm text-muted">
            {spacing.pixels}
          </span>
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Design Tokens/Spacing',
  component: SpacingScale,
} satisfies Meta<typeof SpacingScale>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
