/**
 * 标签页 / 分段筛选
 * ============================================================
 * 与 Segmented 的区别：Tabs 面向「切换视图/时间窗」，样式更轻、
 * 支持角标；Segmented 面向「表单内的互斥选项」。两者都回传值。
 */
import type { ReactNode } from 'react';

export interface TabOption<T extends string = string> {
  value: T;
  label: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: TabOption<T>[];
  size?: 'sm' | 'md';
  className?: string;
}

export function Tabs<T extends string = string>({
  value,
  onChange,
  options,
  size = 'md',
  className = '',
}: TabsProps<T>) {
  return (
    <div className={`uk-tabs uk-tabs-${size} ${className}`} role="tablist">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={option.value === value}
          disabled={option.disabled}
          className={`uk-tab${option.value === value ? ' is-on' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.badge != null ? <span className="uk-tab-badge">{option.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}
