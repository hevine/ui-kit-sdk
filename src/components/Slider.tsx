/**
 * 滑块
 * ============================================================
 * 玻璃滑轨 + 主题色滑块，替代原生蓝条 range。
 */
import type { CSSProperties, ReactNode } from 'react';

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: ReactNode;
  /** 右侧数值显示，如 "0.9×" */
  display?: ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  label,
  display,
  ariaLabel,
  className = '',
  style,
}: SliderProps) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const pct = hi === lo ? 0 : Math.max(0, Math.min(100, ((value - lo) / (hi - lo)) * 100));
  return (
    <span className={`ui-slider-row${disabled ? ' disabled' : ''} ${className}`} style={style}>
      {label != null ? <span className="ui-slider-label">{label}</span> : null}
      <input
        type="range"
        className="ui-slider"
        min={lo}
        max={hi}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        style={{ '--ui-fill': `${pct}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {display != null ? <span className="ui-slider-display">{display}</span> : null}
    </span>
  );
}
