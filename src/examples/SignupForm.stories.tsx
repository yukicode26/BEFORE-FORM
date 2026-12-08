
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, spyOn, userEvent, within } from 'storybook/test';
import { SignupForm } from './SignupForm';

const meta = {
  title: 'Examples/SignupForm',
  component: SignupForm,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A signup demo with native validation and local success feedback. It does not create an account or send your details.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SignupForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = within(canvas.getByRole('form', { name: 'Create account' }));
    const name = form.getByRole('textbox', { name: 'Name' });
    const email = form.getByRole('textbox', { name: 'Email' });
    const consent = form.getByRole('checkbox', { name: 'I agree to the terms' });
    const submit = form.getByRole('button', { name: 'Create account' });

    await userEvent.type(name, 'Sample Person');
    await userEvent.tab();
    await expect(email).toHaveFocus();
    await userEvent.keyboard('sample@example.com');
    await userEvent.tab();
    await expect(consent).toHaveFocus();
    await userEvent.keyboard('[Space]');
    await expect(consent).toBeChecked();
    await userEvent.tab();
    await expect(submit).toHaveFocus();

    const log = spyOn(console, 'log');
    try {
      await userEvent.keyboard('[Enter]');
      await expect(await canvas.findByRole('status')).toHaveTextContent('Thanks, Sample Person!');
      await expect(name).toHaveValue('');
      await expect(email).toHaveValue('');
      await expect(consent).not.toBeChecked();
      await expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  },
};

export const Validation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole('textbox', { name: 'Name' });
    const email = canvas.getByRole('textbox', { name: 'Email' });
    const consent = canvas.getByRole('checkbox', { name: 'I agree to the terms' });
    const submit = canvas.getByRole('button', { name: 'Create account' });

    await userEvent.click(submit);
    await expect(name).toBeInvalid();
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();

    await userEvent.type(name, '   ');
    await userEvent.type(email, 'sample@example.com');
    await userEvent.click(consent);
    await userEvent.click(submit);
    await expect(name).toBeInvalid();
    await expect(email).toHaveValue('sample@example.com');
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();

    await userEvent.clear(name);
    await userEvent.type(name, 'Sample Person');
    await userEvent.clear(email);
    await userEvent.type(email, 'invalid-email');
    await userEvent.click(submit);
    await expect(email).toBeInvalid();
    await expect(name).toHaveValue('Sample Person');
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();

    await userEvent.clear(email);
    await userEvent.type(email, 'sample@example.com');
    await userEvent.click(consent);
    await userEvent.click(submit);
    await expect(consent).toBeInvalid();
    await expect(name).toHaveValue('Sample Person');
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
  },
};
