
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from './Alert';

const meta = {
  title: 'Components/Alert',
  component: Alert,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Alert for feedback such as a saved confirmation or a failed request. Use a FormField error for a message tied to one field, or a Badge for a brief, passive status.",
          "Choose `success` (the default) or `error`. Alert forwards native div props and accepts `children` and `className`. It has no size or dismiss state.",
          "Success uses `role=\"status\"` and error uses `role=\"alert\"` by default. Keep that announcement behaviour unless the surrounding UI provides an intentional alternative. State what happened and what the user can do next.",
          "See Success and Error for copy examples. LoginForm and SignupForm place Alert near the form it refers to. Both variants pair semantic text and background colours from the current theme.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: {
    variant: 'success',
    children: 'Your changes have been saved.',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    children: 'Something went wrong. Please try again.',
  },
};
