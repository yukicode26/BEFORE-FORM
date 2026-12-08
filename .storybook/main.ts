
import tailwindcss from '@tailwindcss/vite';

import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp",
    import.meta.resolve("./manifest-imports.ts")
  ],

  "framework": "@storybook/react-vite",

  async viteFinal(config) {
    config.plugins ??= [];
    config.plugins.push(tailwindcss());

    return config;
  },
};

export default config;
