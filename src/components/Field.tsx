/**
 * 文本输入框
 * ============================================================
 * 统一组件库（Liquid Glass / iOS 26·27 风格）的一部分。
 *
 * 设计约定：
 *  - onChange 统一回传「值」而非事件，调用方少写 e.target.value；
 *  - 透传原生属性（data-*、aria-*、autoFocus 等），迁移时行为不变；
 *  - 全部可受控，label / hint / invalid 负责表单语义。
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'size'> {
  value?: string | number;
  onChange?: (value: string) => void;
  /** 顶部标签 */
  label?: ReactNode;
  /** 底部说明 / 校验提示 */
  hint?: ReactNode;
  /** 输入框前置图标 */
  leading?: ReactNode;
  /** 输入框后置内容（单位、按钮等） */
  trailing?: ReactNode;
  invalid?: boolean;
  block?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  {
    label,
    hint,
    leading,
    trailing,
    invalid,
    block,
    size = 'md',
    className = '',
    value,
    onChange,
    type = 'text',
    disabled,
    ...rest
  },
  ref,
) {
  return (
    <label className={`ui-field${block ? ' block' : ''}${invalid ? ' invalid' : ''} ${className}`}>
      {label != null ? <span className="ui-field-label">{label}</span> : null}
      <span className={`ui-input-wrap ui-${size}${disabled ? ' disabled' : ''}`}>
        {leading != null ? <span className="ui-input-lead">{leading}</span> : null}
        <input
          {...rest}
          ref={ref}
          type={type}
          className="ui-input"
          value={value ?? ''}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        />
        {trailing != null ? <span className="ui-input-trail">{trailing}</span> : null}
      </span>
      {hint != null ? <span className="ui-field-hint">{hint}</span> : null}
    </label>
  );
});
