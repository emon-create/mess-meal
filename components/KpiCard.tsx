'use client';

import type { PointerEvent } from 'react';

export default function KpiCard({
  label,
  value,
  sub,
  index = 0,
}: {
  label: string;
  value: string;
  sub?: string;
  index?: number;
}) {
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-py * 9).toFixed(2)}deg`);
  }

  function onLeave(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  }

  return (
    <div
      className="kpi rise"
      style={{ ['--d' as string]: index } as React.CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub ? <div className="kpi-sub">{sub}</div> : null}
    </div>
  );
}
