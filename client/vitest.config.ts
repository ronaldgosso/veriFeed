/* eslint-disable */
import type { UserConfig } from 'vitest/config';

const config: UserConfig = {
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    globals: true,
  },
};

export default config;
