"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/admin/utils";

export interface SalesChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

export default function SalesAnalyticsChart({
  data,
  currency = "USD",
}: {
  data: SalesChartPoint[];
  currency?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 680;
  const height = 220;
  const padX = 32;
  const padTop = 24;
  const padBottom = 34;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 100);
  const stepX = data.length > 1 ? chartW / (data.length - 1) : 0;

  const coords = data.map((point, idx) => {
    const x = padX + (data.length > 1 ? idx * stepX : chartW / 2);
    const y = padTop + chartH - (point.revenue / maxRevenue) * chartH;
    return { x, y, ...point };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + chartH} L ${coords[0].x} ${padTop + chartH} Z`
      : "";

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;
  const hasAnySales = data.some((d) => d.revenue > 0 || d.orders > 0);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full overflow-visible"
        role="img"
        aria-label="Sales revenue analytics chart"
      >
        <defs>
          <linearGradient id="qlSageArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7D9B84" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#7D9B84" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal subtle guide lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + chartH * (1 - t);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="rgba(25,28,25,0.06)"
              strokeDasharray={t === 0 ? undefined : "4 4"}
            />
          );
        })}

        {/* Area and Line */}
        {areaPath && <path d={areaPath} fill="url(#qlSageArea)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#5F7F66"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data nodes & labels */}
        {coords.map((pt, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={pt.x - (stepX ? stepX / 2 : 24)}
                y={0}
                width={stepX || 48}
                height={height}
                fill="transparent"
              />
              {isHovered && (
                <line
                  x1={pt.x}
                  x2={pt.x}
                  y1={padTop}
                  y2={padTop + chartH}
                  stroke="#5F7F66"
                  strokeOpacity="0.3"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 3.5}
                fill={isHovered ? "#191C19" : "#ffffff"}
                stroke="#5F7F66"
                strokeWidth="2.2"
                style={{ transition: "all 150ms ease" }}
              />
              <text
                x={pt.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill="rgba(25,28,25,0.52)"
                fontWeight={isHovered ? "600" : "500"}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Hover Tooltip */}
      {activePoint && (
        <div
          className="ql-glass-strong pointer-events-none absolute top-0 z-10 rounded-xl px-3 py-2 text-[11px]"
          style={{
            left: `${Math.min(Math.max((activePoint.x / width) * 100, 12), 82)}%`,
            transform: "translateX(-50%)",
          }}
        >
          <p className="font-semibold text-[#191C19]">{activePoint.label}</p>
          <p className="ql-tabular text-[#4C6E54]">
            {formatCurrency(activePoint.revenue, currency)}
          </p>
          <p className="text-[#191C19]/55">
            {activePoint.orders} {activePoint.orders === 1 ? "order" : "orders"}
          </p>
        </div>
      )}

      {!hasAnySales && (
        <p className="mt-2 text-center text-[11px] font-medium text-[#191C19]/45">
          No recorded order revenue for this period yet. Live sales will chart here automatically as orders are placed.
        </p>
      )}
    </div>
  );
}
