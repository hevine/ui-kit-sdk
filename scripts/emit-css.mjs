/**
 * 构建后处理：把 src/styles 下的分层 CSS 拼成可分发的 CSS 文件。
 *
 * 产出：
 *   dist/tokens.css     仅主题令牌（:root + 各 [data-theme]）—— 只想换肤时用它
 *   dist/components.css 仅组件样式（不含令牌）
 *   dist/styles.css     全量（tokens + components），普通接入直接引它
 *
 * 拼接顺序有讲究：令牌必须在前，组件才能读到 var(--accent) 等变量。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stylesDir = path.join(root, 'src/styles');
const distDir = path.join(root, 'dist');

const read = (name) => {
  const file = path.join(stylesDir, name);
  if (!fs.existsSync(file)) throw new Error(`缺少样式源文件：${file}`);
  return fs.readFileSync(file, 'utf8').trim();
};

const banner = (title) =>
  `/* ============================================================\n   ${title}\n   由 @waiyubaodian/ui-kit 构建生成，请勿直接编辑\n   ============================================================ */\n`;

// tokens.css：主题变量定义
const tokens = [
  banner('主题令牌 —— :root 默认值与各主题覆盖，改这里即可整体换肤'),
  read('tokens.css'),
].join('\n\n');

// components.css：组件本体样式（console 内含暗色适配，必须排在表单样式之后）
const components = [
  banner('组件样式 —— 表单控件、下拉菜单、控制台组件、流光玻璃框'),
  read('dropdown.css'),
  read('components.css'),
  read('console.css'),
].join('\n\n');

// styles.css：全量
const full = [
  banner('流光玻璃 UI 组件库 —— 主题令牌 + 组件样式'),
  read('tokens.css'),
  read('dropdown.css'),
  read('components.css'),
  read('console.css'),
].join('\n\n');

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(path.join(distDir, 'tokens.css'), `${tokens}\n`);
fs.writeFileSync(path.join(distDir, 'components.css'), `${components}\n`);
fs.writeFileSync(path.join(distDir, 'styles.css'), `${full}\n`);

const kb = (p) => `${(fs.statSync(p).size / 1024).toFixed(1)} KB`;
for (const name of ['tokens.css', 'components.css', 'styles.css']) {
  console.log(`[css] dist/${name}  ${kb(path.join(distDir, name))}`);
}
