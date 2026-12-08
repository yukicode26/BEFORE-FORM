
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Badge for a brief status or category beside the content it describes. Use Alert for feedback that should be announced, and use Button for actions.",
          "Choose `default` (the default), `success`, or `error`. Badge forwards native span props and accepts `children` and `className`. It has no size or interactive states.",
          "Use meaningful text such as “Completed” or “Failed”. Colour alone should not convey status. A Badge does not announce live updates on its own.",
          "See Default, Success, and Error. Pair a badge with a heading or item label, as in SignupForm. Each variant uses a foreground and background pair from the active theme.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'New',
    className: 'font-semibold',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('New')).toHaveClass('rounded-full', 'bg-primary', 'font-semibold');
  },
};

export const Success: Story = {
  args: {
    variant: 'success',
    children: 'Completed',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    children: 'Failed',
  },
};
