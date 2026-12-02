/**
 * 空态
 * ============================================================
 * 统一「无数据 / 无告警 / 无匹配结果」的留白，避免各页面各写一套。
 */
import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  title,
  hint,
  icon,
  action,
  compact = false,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`uk-empty${compact ? ' is-compact' : ''} ${className}`}>
      {icon != null ? <div className="uk-empty-icon">{icon}</div> : null}
      <div className="uk-empty-title">{title}</div>
      {hint != null ? <div className="uk-empty-hint">{hint}</div> : null}
      {action != null ? <div className="uk-empty-action">{action}</div> : null}
    </div>
  );
}
