/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'public-demo-policy', apply: 'build',
    transformIndexHtml(html,context) { if (!context.filename.endsWith('/index.html')) return html; return [{tag:'meta',attrs:{'http-equiv':'Content-Security-Policy',content:"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"},injectTo:'head-prepend'}]; },
  }],
  preview: {host:'127.0.0.1',port:4174,strictPort:true,proxy:{}},
  server: { host: '127.0.0.1', port: 5174, strictPort: true, fs: { deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/.before-form/**', '**/server/**'] }, proxy: { '/api/ai': { target: 'http://127.0.0.1:8787', changeOrigin: true } } },
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/App.tsx', 'src/{components,examples,website}/**/*.{ts,tsx}', 'server/**/*.ts'],
      exclude: ['**/*.stories.*', '**/*.test.*', '**/*.spec.*', 'server/index.ts'],
    },
    projects: [{
      extends: true,
      test: {
        name: 'logic',
        environment: 'node',
        include: ['src/**/*.{test,spec}.ts', 'server/**/*.test.ts'],
      },
    }, {
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(import.meta.dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});
