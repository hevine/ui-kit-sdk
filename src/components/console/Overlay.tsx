/**
 * 浮层：抽屉 / 模态
 * ============================================================
 * 共用 ESC 关闭与 body 滚动锁定。刻意不引入 react-dom portal：
 * fixed 定位已能脱离普通文档流，SDK 保持零运行时第三方依赖，
 * 也避免宿主里出现第二份 react-dom。若面板处在 transform 容器内，
 * 由宿主自行挂到 body 即可。
 */
import { useEffect, type ReactNode } from 'react';

function useDismiss(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  width?: number | string;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  actions,
  children,
  width,
  className = '',
}: DrawerProps) {
  useDismiss(open, onClose);
  if (!open) return null;
  return (
    <>
      <div className="uk-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        className={`uk-drawer ${className}`}
        style={width != null ? { width: typeof width === 'number' ? `${width}px` : width } : undefined}
        role="dialog"
        aria-modal="true"
      >
        <div className="uk-drawer-head">
          <div className="uk-drawer-title">
            <div className="uk-drawer-title-row">{title}</div>
            {subtitle != null ? <div className="uk-drawer-sub">{subtitle}</div> : null}
          </div>
          <span className="uk-spacer" />
          {actions}
          <button type="button" className="uk-close" onClick={onClose} aria-label="关闭">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="uk-drawer-body">{children}</div>
      </aside>
    </>
  );
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: number | string;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width,
  className = '',
}: ModalProps) {
  useDismiss(open, onClose);
  if (!open) return null;
  return (
    <>
      <div className="uk-scrim" onClick={onClose} aria-hidden="true" />
      <div
        className={`uk-modal ${className}`}
        style={width != null ? { width: typeof width === 'number' ? `${width}px` : width } : undefined}
        role="dialog"
        aria-modal="true"
      >
        <div className="uk-modal-head">
          <h3>{title}</h3>
          <span className="uk-spacer" />
          <button type="button" className="uk-close" onClick={onClose} aria-label="关闭">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
        {footer != null ? <div className="uk-modal-foot">{footer}</div> : null}
      </div>
    </>
  );
}
