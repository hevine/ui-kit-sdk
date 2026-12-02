import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

/**
 * 独立演示页（不依赖宿主工程）。
 *   npm run dev:demo    本地开发
 *   npm run build:demo  产出 dist-demo/
 */
export default defineConfig({
  root: resolve(__dirname, 'demo'),
  plugins: [react()],
  resolve: {
    // 顺序敏感：theme 子路径必须排在主入口前面，否则会被主入口的字符串匹配吃掉
    alias: [
      { find: '@waiyubaodian/ui-kit/theme', replacement: resolve(__dirname, 'src/theme/index.ts') },
      { find: '@waiyubaodian/ui-kit', replacement: resolve(__dirname, 'src/index.ts') },
    ],
  },
  build: {
    outDir: resolve(__dirname, 'dist-demo'),
    emptyOutDir: true,
  },
});
