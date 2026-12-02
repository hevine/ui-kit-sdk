/**
 * 按钮
 * ============================================================
 * 控制台里出现频率最高的控件。颜色全部由 --accent 系列令牌派生，
 * 宿主切换 [data-theme] 时主按钮会跟着换色，不需要业务侧重写。
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 正方形纯图标按钮（仍可传 children 作为无障碍文本） */
  icon?: boolean;
  loading?: boolean;
  block?: boolean;
  leading?: ReactNode;
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    icon = false,
    loading = false,
    block = false,
    leading,
    children,
    className = '',
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`uk-btn uk-btn-${variant} uk-btn-${size}${icon ? ' uk-btn-icon' : ''}${block ? ' uk-btn-block' : ''}${loading ? ' is-loading' : ''} ${className}`}
    >
      {loading ? <span className="uk-spinner" aria-hidden="true" /> : null}
      {!loading && leading != null ? <span className="uk-btn-lead">{leading}</span> : null}
      {children != null ? <span className="uk-btn-label">{children}</span> : null}
    </button>
  );
});
