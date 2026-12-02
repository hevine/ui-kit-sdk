/**
 * 轻量图表
 * ============================================================
 * 只依赖 SVG 与 CSS 变量，不引图表库。颜色默认取 --accent，
 * 因此换主题色时曲线与圆环一起换色。
 */
import { useId, type ReactNode } from 'react';

export interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  strokeWidth?: number;
}

export function Sparkline({
  data,
  width = 88,
  height = 28,
  color = 'var(--accent)',
  fill = true,
  strokeWidth = 1.6,
}: SparklineProps) {
  const gid = useId().replace(/:/g, '');
  if (!data || data.length < 2) {
    return (
      <svg width={width} height={height} aria-hidden="true">
        <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="2 4" />
      </svg>
    );
  }
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);
  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = height - 2 - ((v - min) / span) * (height - 4);
    return [x, y] as const;
  });
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  return (
    <svg width={width} height={height} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`uk-sp-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill ? <path d={area} fill={`url(#uk-sp-${gid})`} /> : null}
      <path d={line} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface RingProps {
  value: number;
  label?: ReactNode;
  sub?: ReactNode;
  color?: string;
  max?: number;
  size?: number;
  className?: string;
}

export function Ring({
  value,
  label,
  sub,
  color = 'var(--accent)',
  max = 100,
  size = 92,
  className = '',
}: RingProps) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, max === 0 ? 0 : value / max));
  const gid = useId().replace(/:/g, '');
  return (
    <div className={`uk-ring ${className}`}>
      <div className="uk-ring-wrap" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
          <defs>
            <linearGradient id={`uk-rg-${gid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.55" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
          </defs>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#uk-rg-${gid})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference * ratio} ${circumference}`}
            className="uk-ring-arc"
          />
        </svg>
        <div className="uk-ring-center">
          <div className="uk-ring-value">{sub ?? Math.round(value)}</div>
          {label != null ? <div className="uk-ring-label">{label}</div> : null}
        </div>
      </div>
    </div>
  );
}
