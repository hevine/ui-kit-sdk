# UI 组件库对接文档

> 目标读者：要把【流光玻璃 UI 组件库】接入到本机其它系统的开发者。
> 适用版本：`@waiyubaodian/ui-kit` v0.2.0（`v0.1.0` 的表单组件与主题 API 全部向后兼容）
> SDK 位置：`/Users/zhua/WorkBuddy/2026-11-22-14-24-29/ui-kit-sdk`

---

## 目录

1. [接入前须知](#1-接入前须知)
2. [方式 A：本地 file: 依赖（推荐）](#2-方式-a本地-file-依赖推荐)
3. [方式 B：发布到 npm](#3-方式-b发布到-npm)
4. [方式 C：直接拷贝 dist（无 Node 环境）](#4-方式-c直接拷贝-dist无-node-环境)
5. [主题与语种接入](#5-主题与语种接入)
6. [组件 API 详解](#6-组件-api-详解)
7. [纯 CSS 类名对照表](#7-纯-css-类名对照表)
8. [播放协调器接入](#8-播放协调器接入)
9. [从原生控件迁移](#9-从原生控件迁移)
10. [自检清单](#10-自检清单)
11. [常见问题](#11-常见问题)
12. [v0.2.0：控制台组件与明暗模式](#12-v020控制台组件与明暗模式)
13. [实例：接入 LinguaOps 服务治理台](#13-实例接入-linguaops-服务治理台)

---

## 1. 接入前须知

### 包结构

```
@waiyubaodian/ui-kit
├─ "."              主入口：组件 + 主题 + 协调器
├─ "./theme"        主题子路径（独立打包，只换肤时用，体积更小）
├─ "./styles.css"   全量样式（令牌 + 组件）
├─ "./tokens.css"   仅主题令牌
└─ "./components.css" 仅组件样式（不含令牌）
```

### 依赖

- `react` / `react-dom` 是 **peerDependency**（`>=17`），宿主工程自己装，不会打进包里。
- 组件库**零运行时第三方依赖**，不需要 UI 框架、Tailwind、CSS-in-JS。
- 构建目标 `es2022`；需要兼容更老的浏览器请在宿主侧自行转译。

### 三条硬约束

1. **样式必须引入一次**：`import '@waiyubaodian/ui-kit/styles.css'`；不引样式只会得到裸标签。
2. **不要在同一页面里再写一份同名 CSS 变量**：令牌由 SDK 的 `tokens.css` 定义，宿主工程只覆盖业务自有变量。
3. **React 宿主只有一份 React**：若宿主同时使用其它 UI 库，注意 peer 版本对齐，避免锁两份 React。

---

## 2. 方式 A：本地 file: 依赖（推荐）

同一台机器上的其它系统用它，**源码唯一，改一次两边都生效**，不需要发版。

### 步骤

```bash
cd /你的/工程
npm i file:/Users/zhua/WorkBuddy/2026-11-22-14-24-29/ui-kit-sdk
```

`node_modules/@waiyubaodian/ui-kit` 会是指向 SDK 目录的软链（symlink），
SDK 改完代码后在宿主侧 `npm run build` 即可看到最新效果。

### 注意

- `npm i file:...` 会执行 SDK 的 `prepack` 脚本（即先构建 `dist`），所以**每次安装都会自动构建一次**。
- 软链方式下，宿主 Vite 需要把 SDK 目录排除在 `optimizeDeps` 预构建之外，否则会出现两份 React。
  Vite 配置示例：

  ```ts
  // vite.config.ts
  export default defineConfig({
    optimizeDeps: {
      exclude: ['@waiyubaodian/ui-kit'],
    },
    server: {
      fs: { allow: ['..'] }, // 允许访问 SDK 目录
    },
  });
  ```

- 如果宿主是 TypeScript 工程，`types` 字段已指向 `dist/index.d.ts`，无需额外配置。
  若提示找不到类型，先执行一次 `npm run build`（SDK 未构建时没有 `.d.ts`）。

### 校验安装

```bash
npm ls @waiyubaodian/ui-kit
ls node_modules/@waiyubaodian/ui-kit/dist/styles.css
```

---

## 3. 方式 B：发布到 npm

### 3.1 构建

```bash
cd ui-kit-sdk
npm install
npm run typecheck
npm run build
npm run pack:check     # 确认 npm pack 的文件清单
```

`npm pack` 只会带上 `package.json` 的 `files` 字段声明的内容：`dist/`、`README.md`、`INTEGRATION.md`、`LICENSE.md`。

### 3.2 发布

```bash
npm login
npm publish --access public
```

发布后在其它系统里：

```bash
npm i @waiyubaodian/ui-kit
```

### 3.3 升级策略

| 场景 | 命令 |
| --- | --- |
| 拉最新版本 | `npm i @waiyubaodian/ui-kit@latest` |
| 锁定某版本 | `npm i @waiyubaodian/ui-kit@0.2.0` |
| 回滚 | `npm i @waiyubaodian/ui-kit@0.0.9` |

### 3.4 离线 tgz 安装（不联外网的环境）

```bash
cd ui-kit-sdk
npm run build
npm pack                       # 产出 waiyubaodian-ui-kit-0.2.0.tgz
```

把 `.tgz` 拷到目标机器后：

```bash
npm i ./waiyubaodian-ui-kit-0.2.0.tgz
```

> 版本号规则：组件 API 变更 → minor；样式细节/修 bug → patch；破坏性变更 → major。

---

## 4. 方式 C：直接拷贝 dist（无 Node 环境）

适用于静态站点、Vue CDN 版、小程序 WebView、或者对方机器没有 npm。

### 4.1 拷贝文件

```bash
node ui-kit-sdk/scripts/copy-into.mjs --target /你的/工程
```

脚本会：

- 把 `dist/styles.css`（含令牌）拷到 `<target>/public/ui-kit/styles.css`（`public` 不存在则用 `static`/`assets`）；
- 把 `dist/tokens.css`、`dist/components.css` 一并拷过去（想分开用时按需删）；
- 打印一段可直接粘贴的 `<link>` 片段。

手动拷贝等价于：

```bash
mkdir -p /你的/工程/public/ui-kit
cp ui-kit-sdk/dist/styles.css /你的/工程/public/ui-kit/styles.css
```

### 4.2 在 HTML 里引用

```html
<link rel="stylesheet" href="/ui-kit/styles.css" />
<html data-theme="blue" data-language="en">
```

### 4.3 纯 CSS 组件（无 React 时）

样式不依赖 React，手写类名即可，见 [第 7 节](#7-纯-css-类名对照表)。
也可以打开 SDK 自带的零依赖预览页看效果：

```bash
open ui-kit-sdk/demo/static-preview.html
```

---

## 5. 主题与语种接入

### 5.1 三个概念

| 概念 | 载体 | 取值 |
| --- | --- | --- |
| 主题色 | `<html data-theme="...">` | `blue` `indigo` `purple` `pink` `teal` `green` `orange` `graphite` |
| 语种 | `<html data-language="...">` | `en` `ja` `ko` |
| 用户覆盖 | `localStorage['wb-theme']` | `{ en?: ThemeId, ja?: ThemeId, ko?: ThemeId }` |

主题令牌与交互态（hover / press / wash / ring / glow）全部由强调色派生，
换主题色时反馈色会自动跟着变，不需要额外维护。

### 5.2 React 接入

```ts
import { applyTheme, resolveTheme, saveTheme, resetTheme, isAutoTheme, themeById, THEMES } from '@waiyubaodian/ui-kit/theme';
import type { Language, ThemeId } from '@waiyubaodian/ui-kit/theme';

// 应用主题（写 DOM 属性）
applyTheme('pink', 'ja');

// 语种切换时：先取该语种生效主题
const lang: Language = 'ja';
applyTheme(resolveTheme(lang), lang);

// 用户手动选色
saveTheme(lang, 'teal');   // 之后 resolveTheme('ja') 返回 teal

// 回到「跟随语种」
resetTheme(lang);
```

### 5.3 非 React 接入

直接改属性即可，不依赖 JS：

```html
<html data-theme="teal" data-language="ko">
```

若要持久化用户选择，在宿主里写 `localStorage['wb-theme']` 再在启动时设置属性即可。

### 5.4 讲解视频 / 画布类需要具体色值时
`videoThemeFor(themeId)` 返回一组具体色值（`accent` `accentSoft` `ink` `surface` `line` …），
用于 canvas、SVG 播放器等不能读 CSS 变量的场景：

```ts
import { videoThemeFor } from '@waiyubaodian/ui-kit/theme';
const t = videoThemeFor('pink');
// t.accent === '#d31a3f'
```

### 5.5 宿主页面的底色由你自己决定

SDK 只提供**令牌**与**组件样式**，不接管宿主页面的背景。
玻璃控件是「白底 + 描边 + 背景模糊」的组合，在纯白页面上会显得很淡 —— 建议宿主给页面铺一层
与令牌配套的渐变背景，控件的层次立刻就出来了：

```css
body {
  background:
    radial-gradient(1100px 560px at 10% -10%, var(--tint-1), var(--tint-1f)),
    radial-gradient(900px 480px at 92% 2%, var(--tint-2), var(--tint-2f)),
    radial-gradient(820px 620px at 58% 106%, var(--tint-3), var(--tint-3f)),
    linear-gradient(180deg, var(--bg-top), var(--bg-mid) 50%, var(--bg-bottom));
  background-attachment: fixed;
}
```

`--tint-1/2/3`、`--bg-top/mid/bottom`、`--blob-a/b` 这些变量会随主题一起变，
背景也会跟着换肤。可直接抄 `demo/static-preview.html` 里的 `<style>` 段。

---

## 6. 组件 API 详解

### 6.1 通用约定

- 所有 `onChange` **回传值**：`Field`/`Area` 回传字符串，`Select`/`Segmented` 回传选项 `value`，`Switch` 回传布尔，`Slider` 回传数字。
- `Field`/`Area` 不传 `value` 时为非受控；传了就是受控组件（内部 `value ?? ''`）。
- 透传原生属性：`Field` 继承 `InputHTMLAttributes`，`Area` 继承 `TextareaHTMLAttributes`；
  `data-*`、`aria-*`、`autoFocus`、`onKeyDown` 等都会原样落到原生节点上。
- `label` / `hint` / `invalid` 三个属性负责表单语义（label 包裹 + 提示 + 错误态），不使用时可直接省略。

### 6.2 `Field`

```tsx
<Field
  label="昵称"          // 顶部标签
  hint="2–16 个字符"    // 底部说明 / 校验提示
  leading={<Icon />}    // 输入框内前置图标
  trailing="个"         // 输入框内后置内容
  invalid={!!error}     // 错误态（同时把 hint 染成警示色）
  block                 // 占满整行
  size="md"             // sm | md | lg
  value={name}
  onChange={setName}
/>
```

### 6.3 `Area`

```tsx
<Area label="笔记" value={note} onChange={setNote} rows={5} hint="支持换行" />
```

`textareaClassName` 用于把业务专属样式挂在 `<textarea>` 本身（而不是包裹层）。

### 6.4 `Select`

```tsx
<Select
  label="语种"
  value={lang}
  onChange={setLang}
  options={[
    { value: 'en', label: '英语', sublabel: 'English' },
    { value: 'ja', label: '日语', icon: <Flag />, trailing: <Badge /> },
  ]}
  placeholder="请选择"
  matchWidth            // 菜单宽度贴合触发按钮
  align="end"           // 菜单向左对齐
/>
```

`Select` 内部就是 `Dropdown`，只是套了统一的字段外壳（label / hint / 尺寸）。

### 6.5 `Switch`

```tsx
<Switch label="自动朗读" hint="每个句子读两遍" checked={on} onChange={setOn} />
```

### 6.6 `Slider`

```tsx
<Slider label="语速" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} display={`${rate}×`} />
```

内部用原生 `<input type="range">` 但完全重绘了轨道与滑块，并通过 `--ui-fill` 变量显示已填充比例。

### 6.7 `Segmented`

```tsx
<Segmented
  value={mode}
  onChange={setMode}
  size="sm"
  options={[{ value: 'a', label: '逐句' }, { value: 'b', label: '整段', disabled: true }]}
/>
```

### 6.8 `AudioPlayer`

```tsx
<AudioPlayer src={blobUrl} label="录音回放" />
```

- 自绘播放键 / 进度条 / 音量 / 倍速（0.75×–2×），替代原生 `<audio controls>` 黑条；
- 自动注册进播放协调器，开播会停掉其它播放器与 TTS；
- `src` 支持 blob URL、data URI、服务端音频地址。

### 6.9 `Dropdown`

```tsx
<Dropdown
  value={value}
  onChange={setValue}
  options={[{ value: 'a', label: '选项 A', sublabel: '说明' }]}
  placeholder="请选择"
  matchWidth
  align="start"
  menuClassName="my-menu"
  onOpenChange={(open) => open && loadMore()}
/>
```

两种用法：

- **声明式**：`options` —— 自动渲染标准行、选中对勾、键盘上下选择；
- **自定义菜单**：`children={(api) => <MyMenu close={api.close} selected={api.selected} />}`。

另有 `trigger={(api) => <MyButton open={api.open} />} ` 自定义触发按钮。

### 6.10 播放协调器 API

| 函数 | 作用 |
| --- | --- |
| `registerMediaPlayer(id, { stop })` | 注册播放器实例，返回注销函数（组件卸载必须调用） |
| `claimMediaPlayback(id)` | 申请播放权：停掉其它播放器 + 所有 TTS |
| `releaseMediaPlayback(id)` | 主动释放播放权 |
| `getActiveMediaId()` | 当前占用者 id |
| `subscribeActiveMedia(fn)` | 订阅占用者变化 |
| `registerSpeechStop(stop)` | 登记朗读源（TTS），返回注销函数 |
| `stopAllSpeech()` | 停掉全部朗读 |

---

## 7. 纯 CSS 类名对照表

用于非 React 工程或自绘组件时对齐观感。

| 类名 | 作用 |
| --- | --- |
| `.ui-field` / `.ui-field.block` | 字段外壳（纵向排列 / 整行） |
| `.ui-field-label` | 顶部标签 |
| `.ui-field-hint` | 底部提示 |
| `.ui-field.invalid` | 错误态（输入框描边 + 提示变红） |
| `.ui-input-wrap` `.ui-input-wrap.ui-sm` `.ui-input-wrap.ui-lg` | 输入框外壳（聚焦环在壳上） |
| `.ui-input` | 原生 input 本身 |
| `.ui-input-lead` / `.ui-input-trail` | 前置图标 / 后置内容 |
| `.ui-textarea` | 多行文本 |
| `.ui-select-trigger` / `.select-field` | 下拉触发按钮（`.open` 为展开态） |
| `.sf-label` | 触发按钮里的当前值文本 |
| `.caret` | 展开箭头 |
| `.ui-switch-row` / `.ui-switch` / `.ui-switch.on` / `.ui-switch-knob` | 开关 |
| `.ui-slider-row` / `.ui-slider` / `.ui-slider-label` / `.ui-slider-display` | 滑块 |
| `.ui-segmented` / `.ui-seg-btn` / `.ui-seg-btn.active` | 分段控件 |
| `.ui-audio-player` / `.ui-audio-btn` / `.ui-audio-btn.primary` / `.ui-audio-time` / `.ui-audio-progress` / `.ui-audio-rate` | 音频播放器 |
| `.wb-dropdown` / `.wb-dropdown-menu` / `.wb-dropdown-list` / `.wb-dropdown-item(.active)` / `.wb-dropdown-label` / `.wb-dropdown-sub` / `.wb-dropdown-trail` / `.wb-dropdown-empty` | 下拉浮层 |
| `.liquid-glass-frame` / `.liquid-glass-inner` | 流光玻璃容器 |

关键 CSS 变量：

```css
--accent --accent-deep --accent-light --accent-rgb --accent-soft
--accent-hover --accent-press --accent-wash --accent-wash-strong
--accent-ring --accent-glow
--ink --ink-soft --muted --line --line-strong
--glass --glass-soft --glass-strong --glass-line --glass-edge
--radius --radius-sm --blur --shadow --shadow-sm
--bg-top --bg-mid --bg-bottom --tint-1 --tint-2 --tint-3
```

---

## 8. 播放协调器接入

### 8.1 媒体播放器

```tsx
const id = useId();
useEffect(() => registerMediaPlayer(id, { stop: () => audioRef.current?.pause() }), [id]);

async function onPlay() {
  claimMediaPlayback(id);
  await audioRef.current?.play();
}
```

### 8.2 TTS 朗读源

`speechSynthesis` 是全局单例，只能靠登记 stop 函数来仲裁：

```tsx
useEffect(() => registerSpeechStop(() => window.speechSynthesis?.cancel()), []);
```

媒体开播时会自动调用 `stopAllSpeech()`，朗读开播时调用 `claimSpeechPlayback()` 会停掉所有媒体。

### 8.3 注意

- `registerMediaPlayer` 返回的注销函数**必须在卸载时调用**（StrictMode 下 effect 会 mount → unmount → mount，成对注册/注销才不残留）。
- 协调器是**模块级单例**，同一页面里多次 import 也只有一份状态。

---

## 9. 从原生控件迁移

| 原生 | 换成 | 注意点 |
| --- | --- | --- |
| `<input>` | `<Field>` | `onChange` 改为回传值；`label` 换成组件属性 |
| `<textarea>` | `<Area>` | 同上；业务样式用 `textareaClassName` |
| `<select>` | `<Select>` | 选项改成 `{ value, label }` 数组 |
| `<input type="checkbox">` | `<Switch>` | `checked` + `onChange(checked)` |
| `<input type="range">` | `<Slider>` | 增加 `display` 显示当前值 |
| 原生 `<audio controls>` | `<AudioPlayer>` | `src` 传 blob / URL |
| 手写下拉 | `<Dropdown>` | 浮层挂到 `body`，自带翻转避让 |

迁移后请把宿主里对应的原生控件 CSS 删掉或加 `display:none`，否则会出现双层边框。

---

## 10. 自检清单

接入后逐条验证：

- [ ] 浏览器 Network 里能看到 `styles.css`（200，size 合理）；
- [ ] 页面 `<html>` 上有 `data-theme` 与 `data-language` 属性；
- [ ] 输入框聚焦时出现主题色聚焦环，而不是浏览器默认蓝色描边；
- [ ] 下拉菜单浮层不被父级 `overflow:hidden` 裁掉；
- [ ] 深色模式下控件没有变黑（SDK 已锁定 `color-scheme: light`）；
- [ ] 同屏两个播放器同时播放时只有一个出声；
- [ ] 切语种后强调色随之变化（en 蓝 / ja 粉 / ko 青）。

快速验证脚本（检查安装与样式引入）：

```bash
node ui-kit-sdk/scripts/copy-into.mjs --target /你的/工程 --check
```

---

## 11. 常见问题

**Q：组件没有样式，只有裸标签。**
A：样式没引。在入口文件加 `import '@waiyubaodian/ui-kit/styles.css';`，确认顺序在业务 CSS 之前（业务 CSS 才能覆盖 SDK 样式）。

**Q：TypeScript 报「找不到模块 `@waiyubaodian/ui-kit`」或没有类型。**
A：SDK 还没构建过，`dist/index.d.ts` 不存在。先在 SDK 目录跑 `npm run build`。

**Q：Hooks 报错 / `Invalid hook call`。**
A：页面上出现了两份 React。检查宿主是否同时装了 `react` 与 `react-dom`，以及 Vite `optimizeDeps.exclude` 是否包含 SDK。

**Q：样式不生效，但 import 没报错。**
A：多数是「CSS 顺序」问题——业务 CSS 在 SDK 之后且选择器权重更高。把业务样式降权或调整引入顺序。

**Q：想只用主题色，不用组件。**
A：只引 `@waiyubaodian/ui-kit/tokens.css` 并设置 `data-theme`，不需要 React。

**Q：组件样式接上了，但看起来很淡、几乎没有玻璃感。**
A：SDK 不接管宿主页背景。玻璃控件依赖「白底 + 描边 + 背景模糊」，纯白页面上会显得很淡。
按 [5.5 节](#55-宿主页面的底色由你自己决定) 给页面铺一层渐变背景即可。

**Q：怎么快速确认接入成功？**
A：打开 SDK 的两个演示页对照：`demo/static-preview.html`（零依赖静态预览）与 `npm run dev:demo`（React 演示页）。

**Q：想先看看效果再决定接不接。**
A：直接双击 `demo/static-preview.html`，它只依赖 `dist/styles.css`，无需 Node、无需构建。

**Q：如何打包成 tarball 给别人？**
A：`npm run build && npm pack`，得到 `.tgz`，对方 `npm i ./xxx.tgz`。

**Q：如何让 SDK 跟随我的项目一起热更新？**
A：方式 A 的软链已经支持；在 SDK 目录改完源码后，宿主侧重跑构建即可（组件库是编译产物，不是源码直连）。

---

## 12. v0.2.0：控制台组件与明暗模式

### 12.1 为什么扩充

v0.1.0 只有表单控件（Field / Area / Select / Switch / Slider / Segmented / AudioPlayer / Dropdown）。
把「服务治理台」这类运维后台接进来时，按钮、状态徽标、玻璃面板、标签页、浮层、通知、
计量条、指标卡、空态、悬浮说明、迷你图表都要宿主自己写一遍 —— 既重复，又很难保证换肤时观感一致。
v0.2.0 把这 13 个通用控件沉淀进组件库，全部复用同一套令牌。

| 组件 | 用途 | 关键 props |
| --- | --- | --- |
| `Button` | 主/次/幽灵/危险按钮、图标按钮、加载态 | `variant` `size` `icon` `loading` `leading` `block` |
| `Badge` | 状态/环境/优先级标签 | `tone` `dot`（布尔或自定义色） `outline` `size` |
| `GlassPanel` | 三层流光玻璃面板 | `glare` `lift` `tight` |
| `SectionHeader` | 面板标题 + 副标题 + 右侧动作 | `title` `sub` `right` |
| `useGlare` | 单独给任意元素加指针跟随高光 | 返回 `{ ref, onPointerMove }` |
| `Tabs` | 视图/时间窗切换（比 Segmented 更轻，支持角标） | `value` `onChange` `options` `size` |
| `FilterChips` | 工具条里的单选筛选胶囊（类型/状态/级别），支持计数角标与换行 | `value` `onChange` `options[{value,label,badge,disabled}]` `size` `ariaLabel` |
| `Drawer` / `Modal` | ESC 关闭 + body 滚动锁定 + 玻璃浮层 | `open` `onClose` `title` `actions`/`footer` `width` |
| `ToastHost` | 通知栈（入栈/定时由宿主状态层负责） | `items` `onDismiss` |
| `Meter` | CPU / 内存 / 配额 / 流水线进度 | `value` `max` `tone='auto'` 自动阈值 `display` |
| `StatCard` | KPI 卡（可插 Sparkline） | `label` `value` `unit` `foot` `trend` `sparkline` |
| `EmptyState` | 无数据 / 无告警 / 无匹配 | `title` `hint` `icon` `action` `compact` |
| `Tooltip` | 纯 CSS 悬浮说明（无定位库） | `content` `placement` |
| `Sparkline` / `Ring` | SVG 轻量图表，颜色默认取 `--accent` | `data` / `value` `max` `size` |

CSS 类名统一 `uk-` 前缀（`.uk-btn` `.uk-panel` `.uk-badge` `.uk-tabs` `.uk-chip` `.uk-drawer`
`.uk-modal` `.uk-toast` `.uk-meter` `.uk-stat` `.uk-empty` `.uk-tip` `.uk-ring`），
非 React 工程手写类名即可，见 `src/styles/console.css`。

筛选胶囊用在工具条里，选中态直接读强调色令牌，换主题与明暗时自动跟随：

```tsx
<FilterChips
  ariaLabel="服务类型"
  value={kind}
  onChange={setKind}
  options={[
    { value: 'all', label: '全部类型' },
    { value: 'backend', label: '业务' },
    { value: 'model', label: '模型', badge: 3 },
  ]}
/>
```

### 12.2 明暗模式：与主题色正交的两根轴

v0.1 的 `data-theme` 只表示**强调色**。v0.2 新增 `data-mode` 表示**明暗**，两者可任意组合：

```html
<html data-theme="indigo" data-mode="dark">
```

```ts
import { applyTheme, resolveTheme, applyMode, resolveMode, saveTheme } from '@waiyubaodian/ui-kit/theme';

applyMode(resolveMode());                  // 读 wb-mode，其次跟随系统，默认 light
applyTheme(resolveTheme('en'), 'en');      // 读 wb-theme，按语种默认
applyMode('dark');                         // 只切明暗，强调色不变
saveTheme('en', 'teal');                   // 手动选色后 resolveTheme('en') 返回 teal
```

- 不写 `data-mode` 时完全沿用 v0.1 的浅色外观，**向后兼容**。
- `[data-mode='dark']` 只覆盖中性色、玻璃层、控件层与阴影，**不覆盖 `--accent` 系列**，
  所以换主题色时深/浅两套外观都会跟着变。
- 新增控件令牌：`--control-bg` `--control-bg-strong` `--control-bg-soft`
  `--control-border` `--control-edge` `--control-placeholder` `--control-inset` `--control-knob`。
  v0.1 表单组件在暗色下也读这一组（`console.css` 末尾有集中适配规则），不会再出现「白输入框压在深色面板上」。

> 如果宿主页原本用 `data-theme="light|dark"` 表达明暗，接入时必须先迁移：
> `data-theme` 让给色系，明暗改用 `data-mode`。第 13 节给出完整迁移代码。

### 12.3 新增的自检项

- [ ] `<html>` 上同时有合法的 `data-theme`（blue/indigo/…）与 `data-mode`（light/dark）；
- [ ] 切到 `dark` 后输入框、下拉菜单、开关轨道都变成墨玻璃，而不是白块；
- [ ] 在深色下换主题色，主按钮与聚焦环一起变色；
- [ ] 下拉浮层不被抽屉 / 模态的 `overflow:hidden` 裁掉。

---

## 13. 实例：接入 LinguaOps 服务治理台

本机 `lingua-ops` 已按本节方式接入，可直接对照源码。

### 13.1 安装与构建配置

```bash
cd /Users/zhua/WorkBuddy/2026-11-22-18-07-57/lingua-ops/web
npm i file:../../../2026-11-22-14-24-29/ui-kit-sdk
```

`vite.config.ts` 三个要点（软链场景缺一不可）：

```ts
resolve: {
  dedupe: ['react', 'react-dom', 'react/jsx-runtime'],
  // 把 react 入口锁到宿主这一份，否则 Vite 会从 SDK 目录解析到它的 devDependency React 18
  alias: [
    { find: /^react\/jsx-runtime$/, replacement: `${reactRoot}/jsx-runtime` },
    { find: /^react-dom\/client$/, replacement: `${reactDomRoot}/client` },
    { find: /^react-dom$/, replacement: reactDomRoot },
    { find: /^react$/, replacement: reactRoot },
  ],
},
optimizeDeps: { exclude: ['@waiyubaodian/ui-kit'] },
server: { fs: { allow: ['..', '../../..'] } },
```

宿主是 **React 19**、SDK 的 `dist/*.d.ts` 是按 `@types/react@18` 生成的，
TypeScript 会把两边的 `ReactNode` 判成不同类型（19 多了 `bigint`）。在宿主 `tsconfig.json` 里锁类型解析：

```json
"baseUrl": ".",
"paths": {
  "react": ["./node_modules/@types/react"],
  "react/*": ["./node_modules/@types/react/*"],
  "react-dom": ["./node_modules/@types/react-dom"],
  "react-dom/*": ["./node_modules/@types/react-dom/*"]
}
```

### 13.2 样式顺序与主题迁移

```ts
// main.tsx —— SDK 在前，业务 CSS 在后
import '@waiyubaodian/ui-kit/styles.css';
import './styles/glass.css';

// 旧版用 data-theme="light|dark"，与 SDK 的色系语义冲突，一次性迁移
const legacy = localStorage.getItem('lingua.theme');
if (legacy === 'light' || legacy === 'dark') {
  localStorage.setItem('wb-mode', legacy);
  localStorage.removeItem('lingua.theme');
}
applyMode(resolveMode());
applyTheme(resolveTheme('en'), 'en');
```

业务样式里**删掉所有同名变量**（`--accent` `--ink` `--line` `--ok` `--glass` …），
只保留业务私有变量，并把旧别名映射到 SDK 令牌：

```css
:root {
  --ink-2: color-mix(in srgb, var(--ink) 66%, transparent);
  --glass-hi: var(--glass-strong);
  --glass-mid: var(--glass);
  --glass-lo: var(--glass-soft);
  --edge: var(--control-edge);
  --track: var(--line);
}
```

CSS 变量在使用时才展开，因此 SDK 在 `[data-theme]` / `[data-mode]` 下换肤时，宿主的面板、
抽屉、表格、按钮会**同步**变化，不需要再写一套深色 CSS。

### 13.3 渐进替换策略

宿主保留原有组件名，只把实现换成薄适配层，七个页面零改动即可用上组件库：

```tsx
// components/Glass.tsx
export function Panel(props) {
  return <GlassPanel {...props} className={`panel ${props.className ?? ''}`} />;
}
export function SectionHead({ title, sub, right }) {
  return <SectionHeader title={title} sub={sub} right={right} />;
}
```

其余按同一思路：`Drawer`/`Modal`/`Toasts` → SDK 浮层；`Sparkline`/`Ring` → SDK 图表；
表单里的 `<input>`/`<select>` → `Field`/`Select`；KPI 卡 → `StatCard`；资源条 → `Meter`。

设置页提供主题色 8 选 + 明暗开关 + 组件预览面板，可直接肉眼验收接入是否成功。
