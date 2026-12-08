import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LoginForm } from './LoginForm';

const meta = {
  title: 'Examples/LoginForm',
  component: LoginForm,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A mock login form. Use demo@example.com and demo-password to try a successful login. No real authentication or credential storage.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByLabelText('Email');
    const password = canvas.getByLabelText('Password');
    await expect(email).toBeInvalid();
    await expect(password).toBeInvalid();
    await userEvent.type(email, 'invalid-email');
    await expect(email).toBeInvalid();
    await userEvent.clear(email);

    await userEvent.type(email, 'demo@example.com');
    await userEvent.type(password, 'demo-password');
    await userEvent.keyboard('[Enter]');
    const status = await canvas.findByRole('status', {}, { timeout: 5000 });
    await expect(status).toHaveTextContent('Demo login successful.');
    await expect(email).toHaveValue('');
    await expect(password).toHaveValue('');
    await userEvent.type(email, 'n');
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
  },
};

export const Loading: Story = {
  args: {
    login: fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByLabelText('Email');
    const password = canvas.getByLabelText('Password');
    await userEvent.type(email, 'demo@example.com');
    await userEvent.type(password, 'demo-password');
    await userEvent.dblClick(canvas.getByRole('button', { name: 'Log in' }));
    await expect(canvas.getByRole('button', { name: 'Loading...' })).toBeDisabled();
    await expect(email).toBeDisabled();
    await expect(password).toBeDisabled();
    await expect(args.login).toHaveBeenCalledTimes(1);
    await waitFor(async () => {
      await expect(canvas.getByRole('status')).toHaveTextContent('Demo login successful.');
    }, { timeout: 5000 });
    await expect(email).toBeEnabled();
    await expect(password).toHaveValue('');
  },
};

export const Error: Story = {
  args: {
    login: fn(async () => { throw new globalThis.Error('Mock login failed'); }),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByLabelText('Email');
    await userEvent.type(email, 'demo@example.com');
    await userEvent.type(canvas.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(canvas.getByRole('button', { name: 'Log in' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Could not log in.');
    await userEvent.type(email, 'x');
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Log in' }));
    await expect(await canvas.findByRole('alert')).toBeInTheDocument();
  },
};
