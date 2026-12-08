import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { useId } from 'react';
import { Container } from '..';
import { Section } from './Section';

const spacings = ['sm', 'md', 'lg', 'xl'] as const;

const meta = {
  title: 'Components/Section',
  component: Section,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    docs: {
      description: {
        component: 'Use Section to give a related block responsive vertical padding and a theme-aware background. Default uses the page background and surface uses the surface token. Below 640px and from 640px, padding per edge is sm 24/32px, md 32/48px (default), lg 48/64px, and xl 64/96px at default settings. Accepts native section props and refs. Use aria-labelledby with a visible heading when the block should be a named landmark. Add Container explicitly if the content needs a width limit or side gutters. Use a parent spacing utility for small groups within a section.',
      },
    },
  },
  args: { lang: 'en' },
  render: function RenderSection(args) {
    const headingId = useId();
    return (
      <Section aria-labelledby={headingId} {...args}>
        <Container>
          <h2 id={headingId} className="text-heading-2">Layout examples</h2>
          <p className="mt-2 text-muted">A section with a heading and a centred content area.</p>
        </Container>
      </Section>
    );
  },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const section = within(canvasElement).getByRole('region', { name: 'Layout examples' });
    await expect(section.tagName).toBe('SECTION');
    await expect(section).toHaveAttribute('lang', 'en');
    await expect(within(section).getByRole('heading', { name: 'Layout examples' })).toBeVisible();
    await expect(within(section).getByText('A section with a heading and a centred content area.')).toBeVisible();
  },
};

export const Spacing: Story = {
  render: () => (
    <>
      {spacings.map((spacing, index) => (
        <Section key={spacing} aria-label={`Spacing ${spacing}`} spacing={spacing} variant={index % 2 === 0 ? 'default' : 'surface'}>
          <Container>{spacing}</Container>
        </Section>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const view = canvasElement.ownerDocument.defaultView!;
    let previousPadding = 0;

    for (const spacing of spacings) {
      const section = canvas.getByRole('region', { name: `Spacing ${spacing}` });
      const { paddingTop, paddingBottom } = view.getComputedStyle(section);
      const padding = parseFloat(paddingTop);
      await expect(paddingTop).toBe(paddingBottom);
      await expect(padding).toBeGreaterThan(previousPadding);
      previousPadding = padding;
    }
  },
};

export const SurfaceDark: Story = {
  args: { variant: 'surface' },
  globals: { theme: 'dark', viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const section = within(canvasElement).getByRole('region', { name: 'Layout examples' });
    const themeScope = section.closest('[data-theme]');
    await expect(themeScope).toHaveAttribute('data-theme', 'dark');

    const view = section.ownerDocument.defaultView!;
    await expect(view.getComputedStyle(section).backgroundColor)
      .not.toBe(view.getComputedStyle(themeScope!).backgroundColor);
  },
};
