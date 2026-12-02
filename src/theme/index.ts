/**
 * 主题 = Apple 系统配色（iOS 浅色模式）的几款常用色。
 * CSS 侧在 styles.css 里用 [data-theme="x"] 覆盖变量，这里只负责选择、持久化与写入 DOM。
 */

export type ThemeId =
  | 'blue'
  | 'indigo'
  | 'purple'
  | 'pink'
  | 'teal'
  | 'green'
  | 'orange'
  | 'graphite';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  en: string;
  /** 用于色点展示的主色 */
  swatch: string;
  hint: string;
}

export const THEMES: ThemeDef[] = [
  { id: 'blue', name: '海湾蓝', en: 'Blue', swatch: '#0a6cff', hint: '系统蓝，最中性耐看，英语模式默认' },
  { id: 'indigo', name: '午夜靛', en: 'Indigo', swatch: '#5856d6', hint: '偏冷静，长时间阅读不刺眼' },
  { id: 'purple', name: '紫罗兰', en: 'Purple', swatch: '#af52de', hint: '带一点文学气，适合写作日' },
  { id: 'pink', name: '樱花粉', en: 'Pink', swatch: '#ff2d55', hint: '日语模式默认，和风暖调' },
  { id: 'teal', name: '青瓷', en: 'Teal', swatch: '#30b0c7', hint: '最通透，玻璃层次感最强，韩语模式默认' },
  { id: 'green', name: '苔绿', en: 'Green', swatch: '#34c759', hint: '低刺激，适合长时间背诵' },
  { id: 'orange', name: '琥珀', en: 'Orange', swatch: '#ff9500', hint: '偏暖，冲刺期有推进感' },
  { id: 'graphite', name: '石墨', en: 'Graphite', swatch: '#8e8e93', hint: '最克制，接近纸张' },
];

export type Language = 'en' | 'ja' | 'ko';

/** 未手动指定时，按语种自动适配 */
export const DEFAULT_THEME: Record<Language, ThemeId> = { en: 'blue', ja: 'pink', ko: 'teal' };

const STORAGE_KEY = 'wb-theme';

type Overrides = Partial<Record<Language, ThemeId>>;

function readOverrides(): Overrides {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Overrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeOverrides(next: Overrides): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some((theme) => theme.id === value);
}

/** 当前语种生效的主题：手动选择优先，否则按语种默认 */
export function resolveTheme(language: Language): ThemeId {
  const manual = readOverrides()[language];
  return isThemeId(manual) ? manual : DEFAULT_THEME[language];
}

/** 该语种是否仍在「跟随语种」状态 */
export function isAutoTheme(language: Language): boolean {
  return !isThemeId(readOverrides()[language]);
}

export function saveTheme(language: Language, id: ThemeId): void {
  writeOverrides({ ...readOverrides(), [language]: id });
}

/** 回到跟随语种 */
export function resetTheme(language: Language): void {
  const next = { ...readOverrides() };
  delete next[language];
  writeOverrides(next);
}

export function applyTheme(id: ThemeId, language?: Language): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = id;
  // 语种单独写到 data-language：换肤既走主题色，又允许 CSS 针对语种做细节（字重/纹理/强调件）
  if (language) document.documentElement.dataset.language = language;
  // 不再内联锁定 colorScheme。v0.2 起明暗由 [data-mode] 决定：
  // :root 声明 light，[data-mode='dark'] 声明 dark。内联样式会盖过 CSS，
  // 所以这里只清理旧版本可能留下的值。
  document.documentElement.style.removeProperty('color-scheme');
}

/* ------------------------------------------------------------------
   明暗模式：与主题色正交的第二根轴
   ------------------------------------------------------------------
   data-theme = 强调色（blue / pink / teal …）
   data-mode  = 明暗（light / dark）
   不写 data-mode 时沿用 :root 的浅色默认值，因此对 v0.1 宿主兼容。
   ------------------------------------------------------------------ */

export type ColorMode = 'light' | 'dark';

const MODE_KEY = 'wb-mode';

/** 读取用户选择；未选择时跟随系统，仍没有则默认浅色 */
export function resolveMode(): ColorMode {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

/** 写入 DOM 属性；persist=false 时只做临时切换 */
export function applyMode(mode: ColorMode, persist = true): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.mode = mode;
  if (persist && typeof localStorage !== 'undefined') {
    localStorage.setItem(MODE_KEY, mode);
  }
}

export function saveMode(mode: ColorMode): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(MODE_KEY, mode);
}

export function themeById(id: ThemeId): ThemeDef {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

/**
 * 讲解视频播放器（SDK）的配色令牌，跟随当前语种主题换肤。
 * 与 styles.css 里各 [data-theme] 的强调色保持一致，组件与视频同一套色系。
 */
export interface VideoThemeTokens {
  accent: string;
  accentSoft: string;
  ink: string;
  inkSoft: string;
  surface: string;
  surfaceAlt: string;
  line: string;
}

export function videoThemeFor(id: ThemeId): VideoThemeTokens {
  const rgb: Record<ThemeId, string> = {
    blue: '10, 108, 255',
    indigo: '88, 86, 214',
    purple: '175, 82, 222',
    pink: '255, 45, 85',
    teal: '48, 176, 199',
    green: '52, 199, 89',
    orange: '255, 149, 0',
    graphite: '142, 142, 147',
  };
  const deep: Record<ThemeId, string> = {
    blue: '#0055d4',
    indigo: '#3a38a8',
    purple: '#8a34b5',
    pink: '#d31a3f',
    teal: '#1d8a9e',
    green: '#218a3d',
    orange: '#c46f00',
    graphite: '#636366',
  };
  return {
    accent: deep[id],
    accentSoft: `rgba(${rgb[id]}, 0.12)`,
    ink: '#0a1020',
    inkSoft: '#37425a',
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceAlt: 'rgba(255, 255, 255, 0.62)',
    line: 'rgba(16, 30, 60, 0.08)',
  };
}
