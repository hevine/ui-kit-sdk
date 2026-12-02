/**
 * 流光玻璃面板
 * ============================================================
 * iOS 27 liquid glass 的三层结构：渐变玻璃底 → 镜面描边 → 指针跟随高光。
 * 面板本身不接管宿主页背景，宿主按 INTEGRATION 5.5 铺渐变即可。
 *
 * useGlare 单独导出：拓扑节点、卡片等不方便换成 GlassPanel 的元素
 * 也可以只借这一层高光。
 */
import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';

export function useGlare<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const onPointerMove = (event: PointerEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };
  return { ref, onPointerMove };
}

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** 关闭指针跟随高光（静态面板、性能敏感的长列表） */
  glare?: boolean;
  lift?: boolean;
  tight?: boolean;
  children?: ReactNode;
}

export function GlassPanel({
  glare = true,
  lift = false,
  tight = false,
  className = '',
  children,
  ...rest
}: GlassPanelProps) {
  const { ref, onPointerMove } = useGlare<HTMLDivElement>();
  return (
    <div
      {...rest}
      ref={ref}
      onPointerMove={glare ? onPointerMove : undefined}
      className={`uk-panel${glare ? ' has-glare' : ''}${lift ? ' has-lift' : ''}${tight ? ' is-tight' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export interface SectionHeaderProps {
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  className?: string;
}

export function SectionHeader({ title, sub, right, className = '' }: SectionHeaderProps) {
  return (
    <div className={`uk-section-head ${className}`}>
      <h2>{title}</h2>
      {sub != null ? <span className="uk-section-sub">{sub}</span> : null}
      <span className="uk-spacer" />
      {right}
    </div>
  );
}
