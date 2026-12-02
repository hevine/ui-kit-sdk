/**
 * 开关
 * ============================================================
 * iOS 风格拨动开关，替代原生 checkbox。
 */
import type { ReactNode } from 'react';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
  className = '',
  ariaLabel,
}: SwitchProps) {
  return (
    <label className={`ui-switch-row${disabled ? ' disabled' : ''} ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        className={`ui-switch${checked ? ' on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="ui-switch-knob" />
      </button>
      {label != null || hint != null ? (
        <span className="ui-switch-text">
          {label != null ? <span className="ui-switch-label">{label}</span> : null}
          {hint != null ? <span className="ui-field-hint">{hint}</span> : null}
        </span>
      ) : null}
    </label>
  );
}
