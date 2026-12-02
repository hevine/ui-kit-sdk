/**
 * 筛选胶囊组
 * ============================================================
 * 单选的玻璃胶囊筛选，用于服务类型、运行状态、日志级别等工具条。
 * 与 Segmented 的区别：Segmented 是连体分段托盘，Chips 是独立胶囊，
 * 项数多、需要换行时仍然清晰；选中态走强调色令牌，随主题与明暗换肤。
 */
import type { ReactNode } from 'react';

export interface FilterChipOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** 尾随计数 / 角标 */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface FilterChipsProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: FilterChipOption<T>[];
  size?: 'sm' | 'md';
  /** 无可见标题时给读屏用的组名 */
  ariaLabel?: string;
  className?: string;
}

export function FilterChips<T extends string = string>({
  value,
  onChange,
  options,
  size = 'md',
  ariaLabel,
  className = '',
}: FilterChipsProps<T>) {
  return (
    <div className={`uk-chips uk-chips-${size} ${className}`.trim()} role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            disabled={option.disabled}
            className={`uk-chip${on ? ' is-on' : ''}`}
            onClick={() => onChange(option.value)}
          >
            <span className="uk-chip-label">{option.label}</span>
            {option.badge != null ? <span className="uk-chip-badge">{option.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}