/**
 * 轻通知
 * ============================================================
 * 只负责呈现；入栈/出栈与定时清除留给宿主状态层（例如 SSE 事件流），
 * 这样同一个 ToastHost 既能接实时推送也能接表单提交反馈。
 */
import type { ReactNode } from 'react';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string | number;
  text: ReactNode;
  kind?: ToastKind;
}

export interface ToastHostProps {
  items: ToastItem[];
  onDismiss?: (id: string | number) => void;
  className?: string;
}

export function ToastHost({ items, onDismiss, className = '' }: ToastHostProps) {
  if (items.length === 0) return null;
  return (
    <div className={`uk-toasts ${className}`} role="status" aria-live="polite">
      {items.map((item) => (
        <div
          key={item.id}
          className={`uk-toast uk-toast-${item.kind ?? 'info'}${onDismiss ? ' is-dismissible' : ''}`}
          onClick={onDismiss ? () => onDismiss(item.id) : undefined}
        >
          {item.text}
        </div>
      ))}
    </div>
  );
}
