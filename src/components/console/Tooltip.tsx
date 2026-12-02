/**
 * 悬浮说明
 * ============================================================
 * 纯 CSS 实现（无 portal、无定位库），适合图标按钮、缩写、状态点。
 * 需要富交互浮层时请用 Dropdown 的 children 模式。
 */
import type { ReactNode } from 'react';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: 'top' | 'bottom';
  className?: string;
}

export function Tooltip({ content, children, placement = 'top', className = '' }: TooltipProps) {
  return (
    <span className={`uk-tip-wrap ${className}`}>
      {children}
      <span className={`uk-tip uk-tip-${placement}`} role="tooltip">{content}</span>
    </span>
  );
}
