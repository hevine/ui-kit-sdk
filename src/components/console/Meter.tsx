/**
 * 资源计量条
 * ============================================================
 * CPU / 内存 / 配额 / 流水线进度通用。tone='auto' 时按百分比自动
 * 在 accent → warning → danger 之间切换，宿主不必每个调用点写阈值。
 */
import type { ReactNode } from 'react';
import type { BadgeTone } from './Badge';

export type MeterTone = 'auto' | BadgeTone;

export interface MeterProps {
  value: number;
  max?: number;
  tone?: MeterTone;
  /** 右侧数值文本；传 false 隐藏 */
  display?: ReactNode | false;
  label?: ReactNode;
  height?: number;
  className?: string;
}

function resolveTone(tone: MeterTone, percent: number): BadgeTone {
  if (tone !== 'auto') return tone;
  if (percent >= 88) return 'danger';
  if (percent >= 70) return 'warning';
  return 'accent';
}

export function Meter({
  value,
  max = 100,
  tone = 'auto',
  display,
  label,
  height = 5,
  className = '',
}: MeterProps) {
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const resolved = resolveTone(tone, percent);
  return (
    <div className={`uk-meter ${className}`}>
      {label != null || display !== false ? (
        <div className="uk-meter-head">
          {label != null ? <span className="uk-meter-label">{label}</span> : null}
          <span className="uk-spacer" />
          {display !== false ? (
            <span className="uk-meter-value">{display ?? `${percent.toFixed(0)}%`}</span>
          ) : null}
        </div>
      ) : null}
      <div
        className="uk-meter-track"
        style={{ height }}
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i className={`uk-meter-fill is-${resolved}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
