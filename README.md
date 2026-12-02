# @waiyubaodian/ui-kit

> 流光玻璃 UI 组件库 —— Liquid Glass（iOS 26/27）风格的表单控件、通用下拉与主题令牌。
> 随语种（en / ja / ko）自动换肤；组件与主题令牌可独立用于任意前端工程。

本 SDK 从【外语考证宝典】主项目中抽取而来，主项目与其它系统共用**同一份源码**，
组件样式、主题令牌、播放协调器都不再各写一份。

### 先看效果

| 演示 | 打开方式 | 说明 |
| --- | --- | --- |
| 零依赖静态预览 | 双击 `demo/static-preview.html` | 纯 HTML + 一个 CSS 文件，不需要 Node |
| React 演示页 | `npm run dev:demo` | 用真实组件渲染，含换肤控制台 |
| 已构建产物 | `dist-demo/index.html` | `npm run build:demo` 的结果 |

<p align="center">
  <img src="docs/preview-react-demo.png" width="46%" alt="React 演示页" />
  <img src="docs/preview-static.png" width="46%" alt="零依赖静态预览" />
</p>

---

## 目录

- [它包含什么](#它包含什么)
- [三种接入方式](#三种接入方式)
- [快速开始（React）](#快速开始react)
- [只要换肤，不要组件](#只要换肤不要组件)
- [非 React 工程（纯 HTML / Vue / 小程序 WebView）](#非-react-工程纯-html--vue--小程序-webview)
- [组件 API 速查](#组件-api-速查)
- [主题与语种](#主题与语种)
- [播放协调器](#播放协调器)
- [本地构建](#本地构建)
- [目录结构](#目录结构)
- [许可](#许可)

---

## 它包含什么

| 模块 | 导出 | 说明 |
| --- | --- | --- |
| 表单 | `Field` `Area` `Select` `Switch` `Slider` `Segmented` | 替代原生 `input / textarea / select / checkbox / range` |
| 下拉 | `Dropdown` | 自绘浮层下拉，支持图标、次级说明、分组、键盘导航、菜单翻转避让 |
| 音频 | `AudioPlayer` | 玻璃播放器，替代原生 `<audio controls>` 黑条 |
| **控制台（v0.2 新增）** | `Button` `Badge` `GlassPanel` `SectionHeader` `Tabs` `FilterChips` `Drawer` `Modal` `ToastHost` `Meter` `StatCard` `EmptyState` `Tooltip` `Sparkline` `Ring` `useGlare` | 运维后台通用件：玻璃面板、启停按钮、状态徽标、筛选胶囊、浮层、KPI 卡、资源条与轻量图表 |
| 主题 | `THEMES` `applyTheme` `resolveTheme` `saveTheme` `resetTheme` `applyMode` `resolveMode` `saveMode` `themeById` `videoThemeFor` | 8 套系统配色 + 语种自动换肤 + **明暗双模**（`data-mode`） |
| 协调 | `registerMediaPlayer` `claimMediaPlayback` `registerSpeechStop` `stopAllSpeech` … | 同屏只允许一个音源出声 |
| 样式 | `@waiyubaodian/ui-kit/styles.css` | 令牌 + 组件样式（也可拆成 `tokens.css` / `components.css`） |

> 控制台组件的完整 API、明暗模式与真实接入实例见 [`INTEGRATION.md` 第 12–13 节](INTEGRATION.md)。

样式表**不依赖 React**，可以单独拷到任意工程使用；组件包把 React 作为 peerDependency，
宿主工程用自己的 React 实例，不会出现两份 React 导致 Hooks 失效。

---

## 三种接入方式

| 方式 | 适用 | 做法 |
| --- | --- | --- |
| **A. 本地 file: 依赖** | 同一台机器上的其它系统（推荐，源码唯一） | `npm i file:/绝对路径/ui-kit-sdk` |
| **B. 发布到 npm** | 跨机器 / 团队协作 | `npm publish`（见本文末尾「发布」） |
| **C. 离线 tgz** | 给不联外网的环境 | `npm i ./waiyubaodian-ui-kit-0.2.0.tgz` |
| **D. 直接拷贝 dist** | 没有 Node 环境、或非前端构建链 | 把 `dist/styles.css`（或 `tokens.css`）拷进静态资源目录 |

细节见 **[INTEGRATION.md](./INTEGRATION.md)**（完整对接文档）。

---

## 快速开始（React）

### 1. 安装

```bash
cd /你的/工程
npm i file:/Users/zhua/WorkBuddy/2026-11-22-14-24-29/ui-kit-sdk
```

或发布后：

```bash
npm i @waiyubaodian/ui-kit
```

### 2. 引样式（只需一次）

```ts
// main.tsx / main.ts
import '@waiyubaodian/ui-kit/styles.css';
```

### 3. 用组件

```tsx
import { Field, Area, Select, Switch, Slider, Segmented, AudioPlayer } from '@waiyubaodian/ui-kit';

export function Example() {
  return (
    <>
      <Field
        label="昵称"
        value={name}
        onChange={setName}          // 回传的是「值」，不是事件
        placeholder="请输入"
        hint="2–16 个字符"
      />

      <Area label="笔记" value={note} onChange={setNote} rows={4} />

      <Select
        label="语种"
        value={lang}
        onChange={setLang}
        options={[
          { value: 'en', label: '英语' },
          { value: 'ja', label: '日语' },
          { value: 'ko', label: '韩语' },
        ]}
      />

      <Switch label="自动朗读" checked={auto} onChange={setAuto} />

      <Slider label="语速" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} display={`${rate}×`} />

      <Segmented
        value={mode}
        onChange={setMode}
        options={[{ value: 'a', label: '逐句' }, { value: 'b', label: '整段' }]}
      />

      <AudioPlayer src={blobUrl} label="录音回放" />
    </>
  );
}
```

### 4. 接上主题换肤

```ts
import { applyTheme, resolveTheme, saveTheme } from '@waiyubaodian/ui-kit/theme';
import type { Language } from '@waiyubaodian/ui-kit/theme';

// 启动时：按语种取默认主题并写到 <html>
applyTheme(resolveTheme('ja'), 'ja');

// 用户手动选色后覆盖（会持久化到 localStorage）
saveTheme('ja', 'pink');
```

---

## 只要换肤，不要组件

只导 CSS 令牌即可，`tokens.css` 里定义 `:root` 与 `[data-theme]` 覆盖：

```html
<link rel="stylesheet" href="./ui-kit/tokens.css" />
```

```html
<html data-theme="teal" data-language="ko">
```

可用的 CSS 变量（节选，完整见 `src/styles/tokens.css`）：

```css
--accent        /* 主题强调色 */
--accent-soft   /* 强调色浅染 */
--accent-glow   /* 强调色投影 */
--glass         /* 玻璃底色 */
--glass-line    /* 玻璃描边 */
--radius        /* 圆角 */
--blur          /* 背景模糊半径 */
--ink           /* 主文字 */
--muted         /* 次文字 */
```

---

## 非 React 工程（纯 HTML / Vue / 小程序 WebView）

组件库本体是 React 实现，但**样式是纯 CSS**。把 `dist/styles.css` 引进去，
按下面的类名手写 HTML 即可获得同样的流光玻璃观感：

```html
<link rel="stylesheet" href="./ui-kit/styles.css" />

<label class="ui-field block">
  <span class="ui-field-label">昵称</span>
  <span class="ui-input-wrap ui-md">
    <input class="ui-input" placeholder="请输入" />
  </span>
  <span class="ui-field-hint">2–16 个字符</span>
</label>

<div class="ui-switch-row">
  <button type="button" role="switch" aria-checked="true" class="ui-switch on">
    <span class="ui-switch-knob"></span>
  </button>
  <span class="ui-switch-text">
    <span class="ui-switch-label">自动朗读</span>
  </span>
</div>

<span class="ui-slider-row">
  <span class="ui-slider-label">语速</span>
  <input type="range" class="ui-slider" min="0" max="100" step="1" style="--ui-fill: 60%" />
  <span class="ui-slider-display">0.9×</span>
</span>

<span class="ui-field">
  <span class="ui-field-label">语种</span>
  <button type="button" class="select-field open">
    <span class="sf-label">日语</span>
    <svg class="caret" width="12" height="12" viewBox="0 0 24 24">…</svg>
  </button>
</span>
```

完整类名对照见 [INTEGRATION.md](./INTEGRATION.md#纯-css-类名对照表)。

---

## 组件 API 速查

完整参数见 [INTEGRATION.md](./INTEGRATION.md#组件-api-详解)。

| 组件 | 关键 props |
| --- | --- |
| `Field` | `value` `onChange(value)` `label` `hint` `leading` `trailing` `invalid` `block` `size` + 全部原生 input 属性 |
| `Area` | `value` `onChange(value)` `label` `hint` `invalid` `block` `textareaClassName` + 原生 textarea 属性 |
| `Select` | `value` `onChange(value)` `options` `placeholder` `label` `hint` `disabled` `block` `size` `align` `matchWidth` |
| `Switch` | `checked` `onChange(checked)` `label` `hint` `disabled` |
| `Slider` | `value` `onChange(value)` `min` `max` `step` `label` `display` `disabled` |
| `Segmented` | `value` `onChange(value)` `options[{value,label,disabled}]` `label` `size` |
| `FilterChips` | `value` `onChange(value)` `options[{value,label,badge,disabled}]` `size` `ariaLabel` |
| `AudioPlayer` | `src` `label`（自动注册进播放协调器） |
| `Dropdown` | `options` 或 `children` 自定义菜单、`trigger` 自定义触发器、`align` `matchWidth` `menuClassName` `onOpenChange` |

约定：所有 `onChange` **回传值**（`Field`/`Area` 回传字符串，`Select`/`Segmented` 回传选项 value），
不传 `value` 即为非受控，透传原生属性（`data-*` / `aria-*` / `autoFocus` 等）行为不变。

---

## 主题与语种

8 套系统配色（浅色模式）：

| id | 名称 | 默认语种 |
| --- | --- | --- |
| `blue` | 海湾蓝 | 英语 |
| `indigo` | 午夜靛 | |
| `purple` | 紫罗兰 | |
| `pink` | 樱花粉 | 日语 |
| `teal` | 青瓷 | 韩语 |
| `green` | 苔绿 | |
| `orange` | 琥珀 | |
| `graphite` | 石墨 | |

语种默认映射在 `DEFAULT_THEME = { en: 'blue', ja: 'pink', ko: 'teal' }`。
换肤写两个属性即可：`documentElement.dataset.theme` / `documentElement.dataset.language`。

---

## 播放协调器

浏览器原生 `speechSynthesis` 是全局单例，多个播放器同时播会互相打架。
SDK 提供极小的注册表，任一播放器开播前先广播 stop，保证同屏只有一个音源：

```ts
import { registerMediaPlayer, claimMediaPlayback, registerSpeechStop, stopAllSpeech } from '@waiyubaodian/ui-kit';

useEffect(() => registerMediaPlayer(id, { stop }), [id]);

function onPlay() {
  claimMediaPlayback(id); // 停掉其它播放器 + 所有 TTS
  audio.play();
}
```

---

## 本地构建

```bash
cd ui-kit-sdk
npm install
npm run typecheck     # tsc --noEmit
npm run build         # tsc 声明 + vite 库构建 + CSS 拼装
npm run pack:check    # npm pack --dry-run，确认发布内容
```

构建产物：

```
dist/ui-kit.js        ESM 入口
dist/ui-kit.cjs       CJS 入口
dist/index.d.ts       类型声明
dist/theme.js|cjs     主题子路径（独立打包，宿主可只换肤不引组件）
dist/styles.css       全量样式（tokens + components）
dist/tokens.css       仅令牌
dist/components.css   仅组件
```

---

## 目录结构

```
ui-kit-sdk/
├─ src/
│  ├─ components/     Field Area Select Switch Slider Segmented AudioPlayer Dropdown
│  ├─ theme/          主题定义、换肤与持久化
│  ├─ player/         播放协调器（全局单例）
│  ├─ styles/         tokens.css / dropdown.css / components.css
│  └─ index.ts        统一出口
├─ demo/              独立演示页（React + 零依赖静态预览）
├─ scripts/           emit-css.mjs（拼 CSS）/ copy-into.mjs（拷进目标工程）
├─ dist/              构建产物
├─ README.md          本文件
├─ INTEGRATION.md     对接文档（完整）
└─ LICENSE.md
```

---

## 许可

MIT，见 [LICENSE.md](./LICENSE.md)。
