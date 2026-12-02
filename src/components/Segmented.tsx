/**
 * 分段选择
 * ============================================================
 * iOS 分段控件，用于少量互斥选项（语速档位、试听切换等）。
 */
import type { ReactNode } from 'react';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps<T extends string = string> {
  value: T | null;
  onChange: (value: T) => void;
  options: SegmentOption<T>[];
  label?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export function Segmented<T extends string = string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
  className = '',
}: SegmentedProps<T>) {
  return (
    <span className={`ui-field ${className}`}>
      {label != null ? <span className="ui-field-label">{label}</span> : null}
      <span className={`ui-segmented ui-${size}`} role="tablist">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={option.value === value}
            disabled={option.disabled}
            className={`ui-seg-btn${option.value === value ? ' active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </span>
    </span>
  );
}
