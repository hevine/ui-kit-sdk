/**
 * 指标卡（KPI）
 * ============================================================
 * 自带流光玻璃外壳、指针高光与迷你曲线插槽。sparkline 由宿主传入
 * ReactNode，SDK 不绑定任何图表库。
 */
import type { ReactNode } from 'react';
import { GlassPanel } from './GlassPanel';

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  foot?: ReactNode;
  /** 变化徽标，例如 <Badge tone="success">-3.2%</Badge> */
  trend?: ReactNode;
  sparkline?: ReactNode;
  icon?: ReactNode;
  glare?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  unit,
  foot,
  trend,
  sparkline,
  icon,
  glare = true,
  className = '',
}: StatCardProps) {
  return (
    <GlassPanel glare={glare} className={`uk-stat ${className}`}>
      <div className="uk-stat-label">
        {icon != null ? <span className="uk-stat-icon">{icon}</span> : null}
        {label}
      </div>
      <div className="uk-stat-value">
        {value}
        {unit != null ? <span className="uk-stat-unit">{unit}</span> : null}
      </div>
      <div className="uk-stat-foot">
        {foot}
        {trend != null ? <span className="uk-stat-trend">{trend}</span> : null}
      </div>
      {sparkline != null ? <div className="uk-stat-spark">{sparkline}</div> : null}
    </GlassPanel>
  );
}
