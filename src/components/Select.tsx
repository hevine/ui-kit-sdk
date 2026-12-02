/**
 * 下拉选择
 * ============================================================
 * 玻璃下拉选择器：复用自研 Dropdown，视觉与菜单风格完全统一，
 * 彻底弃用浏览器原生 select（原生控件无法换肤、样式不可控）。
 */
import type { ReactNode } from 'react';
import Dropdown, { type DropdownOption } from './Dropdown';

export interface SelectOption<T extends string = string> extends DropdownOption<T> {}

export interface SelectProps<T extends string = string> {
  value: T | null;
  onChange?: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  label?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  block?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  buttonClassName?: string;
  ariaLabel?: string;
  title?: string;
  align?: 'start' | 'end';
  /** 菜单宽度不窄于触发按钮；内容更宽时按内容撑开 */
  matchWidth?: boolean;
}

export function Select<T extends string = string>({
  value,
  onChange,
  options,
  placeholder,
  label,
  hint,
  disabled,
  block,
  size = 'md',
  className = '',
  buttonClassName = '',
  ariaLabel,
  title,
  align,
  matchWidth,
}: SelectProps<T>) {
  return (
    <span className={`ui-field${block ? ' block' : ''} ${className}`}>
      {label != null ? <span className="ui-field-label">{label}</span> : null}
      <Dropdown<T>
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        block={block}
        align={align}
        matchWidth={matchWidth}
        ariaLabel={ariaLabel}
        title={title}
        triggerClassName={`ui-select-trigger ui-${size} ${buttonClassName}`}
      />
      {hint != null ? <span className="ui-field-hint">{hint}</span> : null}
    </span>
  );
}
