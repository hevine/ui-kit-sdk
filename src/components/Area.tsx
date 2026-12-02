/**
 * 多行文本框
 * ============================================================
 * 统一组件库（Liquid Glass / iOS 26·27 风格）的一部分。
 */
import { forwardRef, type ReactNode, type TextareaHTMLAttributes } from 'react';

export interface AreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value' | 'className'> {
  value?: string;
  onChange?: (value: string) => void;
  label?: ReactNode;
  hint?: ReactNode;
  invalid?: boolean;
  block?: boolean;
  /** 包裹层 class */
  className?: string;
  /** 应用到 textarea 本身的 class，用于保留业务专属样式 */
  textareaClassName?: string;
}

export const Area = forwardRef<HTMLTextAreaElement, AreaProps>(function Area(
  {
    label,
    hint,
    invalid,
    block,
    className = '',
    textareaClassName = '',
    value,
    onChange,
    disabled,
    ...rest
  },
  ref,
) {
  return (
    <label className={`ui-field${block ? ' block' : ''}${invalid ? ' invalid' : ''} ${className}`}>
      {label != null ? <span className="ui-field-label">{label}</span> : null}
      <textarea
        {...rest}
        ref={ref}
        className={`ui-textarea ${textareaClassName}`}
        value={value ?? ''}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
      />
      {hint != null ? <span className="ui-field-hint">{hint}</span> : null}
    </label>
  );
});
