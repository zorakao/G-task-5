import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const pagesBuild = process.env.GITHUB_PAGES === '1';

export default defineConfig(({command}) => ({
  base: pagesBuild ? '/G-task-5/' : '/',
  plugins: [
    react(),
    {
      name: 'production-csp',
      transformIndexHtml(html) {
        return command === 'build'
          ? html.replace('connect-src \'self\' ws://127.0.0.1:* https://api.github.com', "connect-src 'self' https://api.github.com")
          : html;
      },
    },
  ],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
  server: { host: '127.0.0.1' },
  build: { target: 'es2022' },
}));
