import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import App from './App';

const meta = {
  title: 'Examples/App',
  component: App,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NarrowShowcase: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByRole('main');
    const showcase = within(page);
    const signup = within(showcase.getByRole('form', { name: 'Create account' }));
    const signupConsent = signup.getByRole('checkbox', { name: 'I agree to the terms' });
    const demoConsent = showcase.getAllByRole('checkbox', { name: 'I agree to the terms' })
      .find((checkbox) => checkbox !== signupConsent);
    if (!demoConsent) throw new Error('Expected a standalone checkbox in the showcase');

    await expect(showcase.getByRole('heading', { level: 1 })).toHaveTextContent('My Design System');
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth + 1);
    demoConsent.focus();
    await userEvent.keyboard('[Space]');
    await expect(showcase.getByText('Checked!', { exact: true })).toBeVisible();
    await expect(signupConsent).not.toBeChecked();
    await userEvent.keyboard('[Space]');
    await expect(showcase.getByText('Not checked', { exact: true })).toBeVisible();
  },
};
