
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Card to group related content on a single surface. Use a semantic section or article when the group itself needs document meaning. A Card is a div and should not stand in for a link or button.",
          "Card forwards native div props and accepts `children` and `className`. It has no variants, sizes, or interactive states.",
          "Give grouped content an appropriate heading when helpful. Place actions inside the Card as native controls such as Button or a link. Keep tab order and heading order logical.",
          "See With Content for a heading and supporting text. SignupForm and LoginForm use Card to group whole forms. The surface and border follow the active theme.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'This is a simple card.',
  },
};

export const WithContent: Story = {
  args: {
    children: (
      <div className="space-y-2">
        <h2 className="text-heading-2">
          Card title
        </h2>
        <p className="text-muted">
          This card can hold different types of content.
        </p>
      </div>
    ),
  },
};
