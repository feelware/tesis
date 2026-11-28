"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { MyGameInfo } from "@/lib/game/types";
import { percent } from "./melody-view";
import { SparklineLegend, TREND_METRICS } from "./Sparkline";

interface ProgressChartProps {
  games: MyGameInfo[];
  onSelect: (roomId: string) => void;
}

const HEIGHT = 340;
const MARGIN = { top: 16, right: 24, bottom: 36, left: 48 };
const Y_TICKS = [0, 0.25, 0.5, 0.75, 1];
const MIN_LABEL_GAP = 64;
const TOOLTIP_WIDTH = 216;
const TOOLTIP_HEIGHT = 118;

const formatLongDate = (value: string) =>
  new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const formatShortDate = (value: string) =>
  new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

// Gráfico de progreso a ancho completo. El eje X es temporal: la posición de
// cada partida es proporcional a su fecha real (la primera y la última quedan
// en los extremos), de modo que los huecos entre partidas reflejan el tiempo
// transcurrido y no un índice equidistante.
export const ProgressChart = ({ games, onSelect }: ProgressChartProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const update = () => setWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const points = games
    .map((game) => ({ game, time: Date.parse(game.finishedAt) }))
    .sort((a, b) => a.time - b.time);
  const times = points.map((point) => point.time);
  const tMin = points.length > 0 ? Math.min(...times) : 0;
  const tMax = points.length > 0 ? Math.max(...times) : 0;
  const plotWidth = Math.max(width - MARGIN.left - MARGIN.right, 1);
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;

  const xOf = (time: number) =>
    tMax === tMin
      ? MARGIN.left + plotWidth / 2
      : MARGIN.left + ((time - tMin) / (tMax - tMin)) * plotWidth;
  const yOf = (value: number) => MARGIN.top + (1 - value) * plotHeight;

  const activePoint = active !== null ? points[active] : null;

  const xLabels: { x: number; label: string }[] = [];
  for (const point of points) {
    const x = xOf(point.time);
    const label = formatShortDate(point.game.finishedAt);
    const previous = xLabels[xLabels.length - 1];
    if (previous && x - previous.x < MIN_LABEL_GAP) {
      if (point === points[points.length - 1]) {
        xLabels[xLabels.length - 1] = { x, label };
      }
      continue;
    }
    xLabels.push({ x, label });
  }

  const nearestIndex = (clientX: number, target: SVGRectElement) => {
    const rect = target.getBoundingClientRect();
    const ratio = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
    const targetTime = tMin + ratio * (tMax - tMin);
    let best = 0;
    for (let index = 1; index < points.length; index += 1) {
      if (
        Math.abs(points[index].time - targetTime) <
        Math.abs(points[best].time - targetTime)
      ) {
        best = index;
      }
    }
    return best;
  };

  const handleMove = (event: MouseEvent<SVGRectElement>) => {
    if (points.length === 0) return;
    setActive(nearestIndex(event.clientX, event.currentTarget));
  };

  const handleClick = (event: MouseEvent<SVGRectElement>) => {
    if (points.length === 0) return;
    onSelect(points[nearestIndex(event.clientX, event.currentTarget)].game.roomId);
  };

  let tooltipLeft = 0;
  let tooltipTop = 0;
  if (activePoint) {
    const x = xOf(activePoint.time);
    tooltipLeft =
      x + 16 + TOOLTIP_WIDTH > width ? x - TOOLTIP_WIDTH - 16 : x + 16;
    tooltipTop = Math.min(
      Math.max(yOf(activePoint.game.overall) - TOOLTIP_HEIGHT - 12, 4),
      HEIGHT - TOOLTIP_HEIGHT - 4,
    );
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex justify-end">
        <SparklineLegend />
      </div>
      {width > 0 && points.length > 0 ? (
        <>
          <svg width={width} height={HEIGHT} className="block">
            {Y_TICKS.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={yOf(tick)}
                  y2={yOf(tick)}
                  stroke="#e4e4e7"
                  strokeDasharray="3 3"
                />
                <text
                  x={MARGIN.left - 8}
                  y={yOf(tick)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-zinc-500 text-[11px]"
                >
                  {percent(tick)}
                </text>
              </g>
            ))}
            {xLabels.map((item) => (
              <text
                key={item.x}
                x={item.x}
                y={HEIGHT - 10}
                textAnchor="middle"
                className="fill-zinc-500 text-[11px]"
              >
                {item.label}
              </text>
            ))}
            {TREND_METRICS.map((metric) => (
              <polyline
                key={metric.key}
                points={points
                  .map((point) => `${xOf(point.time)},${yOf(point.game[metric.key])}`)
                  .join(" ")}
                fill="none"
                stroke={metric.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {activePoint ? (
              <line
                x1={xOf(activePoint.time)}
                x2={xOf(activePoint.time)}
                y1={MARGIN.top}
                y2={HEIGHT - MARGIN.bottom}
                stroke="#a1a1aa"
                strokeDasharray="4 4"
              />
            ) : null}
            {TREND_METRICS.map((metric) =>
              points.map((point, index) => {
                const isActive = index === active;
                return (
                  <circle
                    key={`${metric.key}-${point.game.roomId}`}
                    cx={xOf(point.time)}
                    cy={yOf(point.game[metric.key])}
                    r={isActive ? 5 : 3.5}
                    fill={metric.color}
                    stroke="white"
                    strokeWidth={isActive ? 2 : 1}
                  />
                );
              }),
            )}
            <rect
              x={MARGIN.left}
              y={MARGIN.top}
              width={plotWidth}
              height={plotHeight}
              fill="transparent"
              className="cursor-pointer"
              onMouseMove={handleMove}
              onMouseLeave={() => setActive(null)}
              onClick={handleClick}
            />
          </svg>
          {activePoint ? (
            <div
              className="pointer-events-none absolute z-10 rounded-lg border border-zinc-200 bg-white p-3 text-xs shadow-lg"
              style={{ left: tooltipLeft, top: tooltipTop, width: TOOLTIP_WIDTH }}
            >
              <p className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                <code className="rounded bg-zinc-100 px-1">
                  {activePoint.game.code}
                </code>
                {formatLongDate(activePoint.game.finishedAt)}
              </p>
              <p className="mt-1 text-zinc-600">
                {activePoint.game.roundCount} rondas · posición{" "}
                {activePoint.game.position} de {activePoint.game.playerCount}
              </p>
              <ul className="mt-1 space-y-0.5">
                {TREND_METRICS.map((metric) => (
                  <li key={metric.key} className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: metric.color }}
                    />
                    {metric.label}: {percent(activePoint.game[metric.key])}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-zinc-400">Clic para ver la partida</p>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
};
