/**
 * @waiyubaodian/ui-kit —— 流光玻璃 UI 组件库
 * ============================================================
 * 一套 Liquid Glass（iOS 26/27）风格的表单控件与主题令牌，
 * 随语种（en / ja / ko）自动换肤，组件与主题令牌可独立用于任意前端工程。
 *
 * 典型用法：
 *   import { Field, Select } from '@waiyubaodian/ui-kit';
 *   import '@waiyubaodian/ui-kit/styles.css';
 *
 * 只想换肤、不用组件时：
 *   import { applyTheme, THEMES } from '@waiyubaodian/ui-kit/theme';
 *   import '@waiyubaodian/ui-kit/tokens.css';
 */

/* ------------------------------ 组件 ------------------------------ */

export { Field, type FieldProps } from './components/Field';
export { Area, type AreaProps } from './components/Area';
export { Select, type SelectOption, type SelectProps } from './components/Select';
export { Switch, type SwitchProps } from './components/Switch';
export { Slider, type SliderProps } from './components/Slider';
export {
  Segmented,
  type SegmentedProps,
  type SegmentOption,
} from './components/Segmented';
export { AudioPlayer, type AudioPlayerProps } from './components/AudioPlayer';

/* ---------------------------- 通用下拉 ---------------------------- */

export { default as Dropdown } from './components/Dropdown';
export type { DropdownOption, DropdownProps } from './components/Dropdown';

/* ------------------------ 控制台通用组件 ------------------------ */
/* 面向服务治理台 / 运维后台：按钮、徽标、玻璃面板、标签页、浮层、
   通知、计量条、指标卡、空态、悬浮说明与轻量图表。
   全部复用同一套主题令牌，随 [data-theme] / [data-mode] 换肤。 */

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/console/Button';
export { Badge, type BadgeProps, type BadgeTone, type BadgeSize } from './components/console/Badge';
export {
  GlassPanel,
  SectionHeader,
  useGlare,
  type GlassPanelProps,
  type SectionHeaderProps,
} from './components/console/GlassPanel';
export { Tabs, type TabsProps, type TabOption } from './components/console/Tabs';
export {
  FilterChips,
  type FilterChipsProps,
  type FilterChipOption,
} from './components/console/FilterChips';
export { Drawer, Modal, type DrawerProps, type ModalProps } from './components/console/Overlay';
export { ToastHost, type ToastHostProps, type ToastItem, type ToastKind } from './components/console/Toast';
export { Meter, type MeterProps, type MeterTone } from './components/console/Meter';
export { StatCard, type StatCardProps } from './components/console/StatCard';
export { EmptyState, type EmptyStateProps } from './components/console/EmptyState';
export { Tooltip, type TooltipProps } from './components/console/Tooltip';
export { Sparkline, Ring, type SparklineProps, type RingProps } from './components/console/Charts';

/* ------------------------------ 主题 ------------------------------ */

export {
  THEMES,
  DEFAULT_THEME,
  resolveTheme,
  isAutoTheme,
  saveTheme,
  resetTheme,
  applyTheme,
  applyMode,
  resolveMode,
  saveMode,
  themeById,
  videoThemeFor,
  type ThemeId,
  type ThemeDef,
  type Language,
  type ColorMode,
  type VideoThemeTokens,
} from './theme';

/* --------------------------- 播放协调器 --------------------------- */

export {
  registerMediaPlayer,
  claimMediaPlayback,
  releaseMediaPlayback,
  getActiveMediaId,
  subscribeActiveMedia,
  registerSpeechStop,
  stopAllSpeech,
  claimSpeechPlayback,
  type MediaControllable,
} from './player/mediaCoordinator';
