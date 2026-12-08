import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { ViewportMap } from 'storybook/viewport';
import { LandingPage } from './LandingPage';

const widths = [320, 375, 768, 1024, 1440];
const viewports: ViewportMap = Object.fromEntries(
  widths.map((width) => [
    `width${width}`,
    { name: `${width}px`, styles: { width: `${width}px`, height: '900px' } },
  ]),
);

const meta = {
  title: 'Examples/LandingPage',
  component: LandingPage,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    viewport: { options: viewports },
    a11y: { test: 'error' },
    docs: {
      description: {
        component: 'A responsive page with a hero, feature cards, an Accordion FAQ, and a contact demo. Section handles spacing and background, while Container aligns content and limits line length. Preview the default story with the Theme and Viewport toolbar controls. The ContactForm uses sample details and keeps feedback local.',
      },
    },
  },
} satisfies Meta<typeof LandingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

const checkOverflow: NonNullable<Story['play']> = async ({ canvasElement }) => {
  const page = within(canvasElement).getByRole('main');
  const { documentElement } = page.ownerDocument;
  await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth + 1);
  await expect(documentElement.scrollWidth).toBeLessThanOrEqual(documentElement.clientWidth + 1);
};

export const Default: Story = {
  play: async (context) => {
    const canvas = within(context.canvasElement);
    const contact = canvas.getByRole('region', { name: 'Try the contact form' });
    await expect(canvas.getByRole('link', { name: 'Jump to the contact demo' })).toHaveAttribute('href', `#${contact.id}`);
    await expect(within(contact).getByRole('form', { name: 'Contact form demo' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: 'Theme tokens' })).toBeVisible();

    const faq = canvas.getByRole('button', { name: 'Does the contact demo send messages?' });
    faq.focus();
    await userEvent.keyboard('[Enter]');
    await expect(faq).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('The form validates sample details and displays feedback in the browser.')).toBeVisible();
    await checkOverflow(context);
  },
};

export const Mobile320: Story = {
  globals: { theme: 'light', viewport: { value: 'width320' } },
  play: checkOverflow,
};

export const Mobile375Dark: Story = {
  globals: { theme: 'dark', viewport: { value: 'width375' } },
  play: checkOverflow,
};

export const Tablet768: Story = {
  globals: { theme: 'light', viewport: { value: 'width768' } },
  play: checkOverflow,
};

export const Desktop1024Dark: Story = {
  globals: { theme: 'dark', viewport: { value: 'width1024' } },
  play: checkOverflow,
};

export const Desktop1440: Story = {
  globals: { theme: 'light', viewport: { value: 'width1440' } },
  play: checkOverflow,
};
