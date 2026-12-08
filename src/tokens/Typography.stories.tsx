
import type { Meta, StoryObj } from '@storybook/react-vite';

function Typography() {
  return (
    <div className="flex max-w-3xl flex-col gap-8 text-foreground">
      <div>
        <p className="mb-2 text-sm text-muted">Heading 1</p>
        <h1 className="text-heading-1">
          Build something great.
        </h1>
      </div>

      <div>
        <p className="mb-2 text-sm text-muted">Heading 2</p>
        <h2 className="text-heading-2">
          A simple design system
        </h2>
      </div>

      <div>
        <p className="mb-2 text-sm text-muted">Body</p>
        <p className="text-body">
          Reusable components make development easier.
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm text-muted">Caption</p>
        <p className="text-caption text-muted">
          Additional information goes here.
        </p>
      </div>
    </div>
  );
}

const meta = {
  title: 'Design Tokens/Typography',
  component: Typography,
} satisfies Meta<typeof Typography>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
