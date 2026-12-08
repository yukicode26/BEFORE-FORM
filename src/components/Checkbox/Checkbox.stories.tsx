
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Checkbox for a boolean choice, optional setting, or consent. Use radio buttons when a group allows only one choice.",
          "Pass a required string `label`. Use `checked` with `onChange` for a controlled checkbox, or `defaultChecked` for an uncontrolled one. Native input props such as `name`, `value`, `required`, and `disabled` are supported. The input type is fixed to `checkbox`; `className` applies to the input.",
          "Write a visible label that explains what checking the box means. The label is clickable, and Space toggles a focused, enabled checkbox. Preserve the focus outline and group related choices in a fieldset with a legend.",
          "See Default, Checked, and Disabled. The SignupForm example combines a required checkbox with a submit Button. The label, accent, and focus outline use the current light or dark theme.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { a11y: { test: 'error' } },
  args: {
    label: 'I agree to the terms',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox', { name: 'I agree to the terms' });
    await expect(checkbox).not.toBeChecked();
    await userEvent.click(canvas.getByText('I agree to the terms'));
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard('[Space]');
    await expect(checkbox).not.toBeChecked();
  },
};

export const Checked: Story = {
  args: {
    label: 'Selected option',
    defaultChecked: true,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled option',
    disabled: true,
  },
};
