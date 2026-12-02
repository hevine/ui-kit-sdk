import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/**
 * 库构建：组件包 + 独立的主题子路径。
 * react / react-dom 作为 peerDependency 外置，宿主工程用自己的 React 实例，
 * 避免出现两份 React 导致 Hooks 失效。
 */
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    // 默认不产出 sourcemap：.map 内嵌 sourcesContent，会把 src 源码一并公开。
    // 需要调试本地崩溃时用 SDK_SOURCEMAP=1 npm run build（发布前记得再构建一次）。
    sourcemap: process.env.SDK_SOURCEMAP === '1',
    target: 'es2022',
    lib: {
      entry: {
        'ui-kit': resolve(__dirname, 'src/index.ts'),
        theme: resolve(__dirname, 'src/theme/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) =>
        format === 'es' ? `${entryName}.js` : `${entryName}.cjs`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
          'react-dom/client': 'ReactDOMClient',
        },
      },
    },
  },
});
