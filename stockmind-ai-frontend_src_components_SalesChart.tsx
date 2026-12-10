import React from 'react';
import { SaleTransaction } from '../types';

export const SalesChart: React.FC<{ sales: SaleTransaction[] }> = ({ sales }) => {
  const recent = sales.slice(-14);
  const maxVal = Math.max(1000, ...recent.map((s) => s.total));
  const w = 620, h = 210, padL = 52, padB = 28, padT = 14, padR = 14;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const pts = recent.map((s, i) => ({
    x: padL + (i / Math.max(1, recent.length - 1)) * plotW,
    y: padT + plotH - (s.total / maxVal) * plotH,
    label: s.date.slice(5)
  }));
  const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${padL},${padT + plotH} ${polyline} ${padL + plotW},${padT + plotH}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 block">
      <polygon points={area} fill="rgba(37,99,235,0.14)" />
      <polyline fill="none" stroke="#2563eb" strokeWidth="2.6" points={polyline} />
      {pts.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="3.5" fill="#1d4ed8" />
          {idx % 2 === 0 && <text x={p.x} y={h - 8} textAnchor="middle" fontSize="10" fill="#64748b">{p.label}</text>}
        </g>
      ))}
    </svg>
  );
};
