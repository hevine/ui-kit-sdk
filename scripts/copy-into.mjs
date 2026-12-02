#!/usr/bin/env node
/**
 * copy-into —— 把 UI 组件库拷进目标工程（方式 C：静态接入）
 * ============================================================
 * 用法：
 *   node scripts/copy-into.mjs --target /path/to/project
 *   node scripts/copy-into.mjs --target /path/to/project --css-only
 *   node scripts/copy-into.mjs --target /path/to/project --check
 *
 * 行为：
 *   --target   目标工程目录（必填）
 *   --css-only 只拷 CSS（默认拷 CSS + 文档）
 *   --check    只做体检：检查目标工程是否已引入样式 / 是否已装包，不写文件
 *
 * 目标静态目录按顺序探测：public → static → assets → src/assets；
 * 都没有时退回 <target>/public。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');

function parseArgs(argv) {
  const args = { target: '', cssOnly: false, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--target' || a === '-t') {
      args.target = argv[i + 1] ?? '';
      i += 1;
    } else if (a === '--css-only') {
      args.cssOnly = true;
    } else if (a === '--check') {
      args.check = true;
    } else if (a === '--help' || a === '-h') {
      args.help = true;
    }
  }
  return args;
}

function fail(message) {
  console.error(`[copy-into] ✗ ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.target) {
  console.log(`用法：node scripts/copy-into.mjs --target <工程目录> [--css-only] [--check]`);
  process.exit(args.help ? 0 : 1);
}

const target = path.resolve(args.target);
if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) {
  fail(`目标目录不存在：${target}`);
}

if (!fs.existsSync(distDir)) {
  fail('SDK 尚未构建，请先在 ui-kit-sdk 目录执行：npm run build');
}

/* --------------------------- --check 体检 --------------------------- */

if (args.check) {
  console.log(`[copy-into] 检查目标工程：${target}`);

  const pkgPath = path.join(target, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    const hasPkg = Boolean(deps['@waiyubaodian/ui-kit']);
    console.log(`  ${hasPkg ? '✓' : '·'} package.json 依赖：${hasPkg ? '已声明 @waiyubaodian/ui-kit' : '未声明'}`);
  } else {
    console.log('  · 该目录没有 package.json（非 npm 工程，跳过依赖检查）');
  }

  const staticDirs = ['public', 'static', 'assets', 'src/assets', 'web/public', 'web/static', 'web/assets'];
  const found = staticDirs
    .map((d) => path.join(target, d))
    .filter((d) => fs.existsSync(d) && fs.statSync(d).isDirectory());
  console.log(`  · 静态目录候选：${found.length ? found.map((d) => path.relative(target, d)).join(', ') : '无（将新建 public）'}`);

  let hits = 0;
  const scan = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (full.split(path.sep).length - target.split(path.sep).length < 4) scan(full);
        continue;
      }
      if (!/\.(tsx?|jsx?|html?|vue|svelte|astro)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, 'utf8');
      if (text.includes('@waiyubaodian/ui-kit/styles.css') || text.includes('ui-kit/styles.css')) {
        console.log(`  ✓ 已引样式：${path.relative(target, full)}`);
        hits += 1;
      }
      if (text.includes('@waiyubaodian/ui-kit')) {
        console.log(`  ✓ 已引组件：${path.relative(target, full)}`);
      }
    }
  };
  scan(target);
  if (!hits) console.log('  ! 没有找到样式引入语句，请在入口文件加：import \'@waiyubaodian/ui-kit/styles.css\';');
  console.log('[copy-into] 检查完成（未写入任何文件）');
  process.exit(0);
}

/* --------------------------- 拷贝文件 --------------------------- */

function pickStaticDir() {
  for (const d of ['public', 'static', 'assets', 'src/assets', 'web/public', 'web/static', 'web/assets']) {
    const full = path.join(target, d);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) return full;
  }
  const fallback = path.join(target, 'public');
  fs.mkdirSync(fallback, { recursive: true });
  return fallback;
}

const staticDir = pickStaticDir();
const outDir = path.join(staticDir, 'ui-kit');
fs.mkdirSync(outDir, { recursive: true });

const cssFiles = ['styles.css', 'tokens.css', 'components.css'];
for (const name of cssFiles) {
  const src = path.join(distDir, name);
  if (!fs.existsSync(src)) continue;
  fs.copyFileSync(src, path.join(outDir, name));
  console.log(`[copy-into] 拷贝 dist/${name} → ${path.relative(target, path.join(outDir, name))}`);
}

if (!args.cssOnly) {
  for (const name of ['README.md', 'INTEGRATION.md', 'LICENSE.md']) {
    const src = path.join(root, name);
    if (!fs.existsSync(src)) continue;
    fs.copyFileSync(src, path.join(outDir, name));
    console.log(`[copy-into] 拷贝 ${name} → ${path.relative(target, path.join(outDir, name))}`);
  }
}

// 静态目录本身就是 Web 根，引用路径相对它算（否则会多出 "public/" 这一层）
const rel = path.relative(staticDir, path.join(outDir, 'styles.css')).split(path.sep).join('/');
console.log('');
console.log('[copy-into] 完成。在页面 <head> 里加：');
console.log(`  <link rel="stylesheet" href="/${rel}" />`);
console.log('[copy-into] 并给 <html> 加上换肤属性：');
console.log('  <html data-theme="blue" data-language="en">');
