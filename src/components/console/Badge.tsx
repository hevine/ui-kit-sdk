/**
 * 徽标 / 状态标签
 * ============================================================
 * 用于服务状态、环境、优先级等短标签。tone 走语义色令牌，
 * dot 可传 true（用当前 tone 取色）或自定义色值（如按服务类型着色）。
 */
import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** true = 使用 tone 语义色的圆点；传字符串则作为自定义色值 */
  dot?: boolean | string;
  outline?: boolean;
  size?: BadgeSize;
  children?: ReactNode;
}

export function Badge({
  tone = 'neutral',
  dot = false,
  outline = false,
  size = 'md',
  className = '',
  children,
  style,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      style={style}
      className={`uk-badge uk-badge-${tone} uk-badge-${size}${outline ? ' is-outline' : ''} ${className}`}
    >
      {dot ? (
        <i
          className="uk-badge-dot"
          aria-hidden="true"
          style={typeof dot === 'string' ? { background: dot } : undefined}
        />
      ) : null}
      {children}
    </span>
  );
}
