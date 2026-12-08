import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ContactForm } from './ContactForm';

const meta = {
  title: 'Examples/ContactForm',
  component: ContactForm,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    docs: { description: { component: 'A local demo of native validation and form composition. It does not send, log, or retain entered details after submission.' } },
  },
} satisfies Meta<typeof ContactForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = within(canvas.getByRole('form', { name: 'Contact form demo' }));
    const email = form.getByRole('textbox', { name: 'Email address' });
    const topic = form.getByRole('combobox', { name: 'Topic' });
    const message = form.getByRole('textbox', { name: 'Message' });
    const reply = form.getByRole('radio', { name: 'No reply needed' });
    const copy = form.getByRole('switch', { name: 'Include a copy' });
    const submit = form.getByRole('button', { name: 'Try demo submission' });

    await userEvent.click(submit);
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
    await expect(email).toBeInvalid();
    await userEvent.type(email, 'sample@example.com');
    await userEvent.tab();
    await expect(topic).toHaveFocus();
    await userEvent.selectOptions(topic, 'feedback');
    await userEvent.type(message, 'A sample message');
    await userEvent.click(submit);
    await expect(reply).toBeInvalid();
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();

    await userEvent.click(reply);
    await userEvent.tab();
    await expect(copy).toHaveFocus();
    await userEvent.keyboard('[Space]');
    await expect(copy).toBeChecked();
    await userEvent.tab();
    await expect(submit).toHaveFocus();
    await userEvent.keyboard('[Enter]');

    await expect(await canvas.findByRole('status')).toHaveTextContent('Demo complete. No message was sent.');
    await expect(email).toHaveValue('');
    await expect(topic).toHaveValue('');
    await expect(message).toHaveValue('');
    await expect(reply).not.toBeChecked();
    await expect(copy).not.toBeChecked();
  },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
