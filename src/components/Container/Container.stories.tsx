import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Container, type ContainerProps } from './Container';

const widthExamples = [
  { size: 'sm', label: 'Small', rem: 36 },
  { size: 'md', label: 'Medium', rem: 48 },
  { size: 'lg', label: 'Large', rem: 64 },
  { size: 'xl', label: 'Extra large', rem: 80 },
  { size: 'full', label: 'Full width', rem: null },
] as const satisfies readonly { size: ContainerProps['size']; label: string; rem: number | null }[];

const meta = {
  title: 'Components/Container',
  component: Container,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    docs: {
      description: {
        component: 'Use Container to centre content and add responsive side gutters. It accepts native div props and refs. Maximum widths include padding: sm is 36rem (576px), md is 48rem (768px), lg is 64rem (1,024px, the default), xl is 80rem (1,280px), and full fills the parent. Side padding per edge is 16px below 640px, 24px from 640px, and 32px from 1,024px at default settings. Use Section or a parent layout for vertical spacing.',
      },
    },
  },
  args: {
    children: <p className="rounded-lg bg-surface p-4">Centred content with room on both sides.</p>,
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { role: 'group', 'aria-label': 'Centred content', lang: 'en' },
  play: async ({ canvasElement }) => {
    const container = within(canvasElement).getByRole('group', { name: 'Centred content' });
    await expect(container).toHaveAttribute('lang', 'en');
    await expect(within(container).getByText('Centred content with room on both sides.')).toBeVisible();
  },
};

export const Widths: Story = {
  render: () => (
    <div className="space-y-4">
      {widthExamples.map(({ size, label }) => (
        <Container key={size} size={size} data-testid={size}>
          <p className="rounded-lg bg-surface p-4">{label}</p>
        </Container>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    const rootFontSize = parseFloat(view.getComputedStyle(canvasElement.ownerDocument.documentElement).fontSize);
    for (const { size, rem } of widthExamples) {
      const { maxWidth } = view.getComputedStyle(canvas.getByTestId(size));
      await expect(maxWidth).toBe(rem === null ? 'none' : `${rem * rootFontSize}px`);
    }
  },
};

export const DarkMobile: Story = {
  globals: { theme: 'dark', viewport: { value: 'mobile1' } },
  args: { size: 'sm' },
};
