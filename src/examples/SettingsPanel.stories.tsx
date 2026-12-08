import type { Meta, StoryObj } from '@storybook/react-vite';
import { SettingsPanel } from './SettingsPanel';

const meta = {
  title: 'Examples/SettingsPanel',
  component: SettingsPanel,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'A local settings demo that combines Tabs, Accordion, Dialog, Card, Button, and Switch.' } },
  },
} satisfies Meta<typeof SettingsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
