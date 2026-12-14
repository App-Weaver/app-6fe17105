"use client";

import React from "react";
import { WrappingPlan, formatMeasure } from "@/lib/wrapping";

interface Props {
  plan: WrappingPlan;
}

export function PaperBlueprintSvg({ plan }: Props) {
  const {
    paperWidth,
    paperLength,
    longSide,
    shortSide,
    endOverhang,
    overlap,
    dimensions,
  } = plan;
  const { unit, style } = dimensions;
  const fmt = (v: number) => formatMeasure(v, unit);

  // Canvas coordinates
  const svgW = 540;
  const svgH = 340;
  const padX = 76;
  const padY = 58;
  const availW = svgW - padX * 2;
  const availH = svgH - padY * 2;

  // Horizontal axis = paperLength, Vertical axis = paperWidth
  const scale = Math.min(availW / paperLength, availH / paperWidth);
  const sheetW = Math.max(paperLength * scale, 80);
  const sheetH = Math.max(paperWidth * scale, 64);
  const sheetX = (svgW - sheetW) / 2;
  const sheetY = (svgH - sheetH) / 2;

  const boxW = longSide * scale;
  const boxH = shortSide * scale;
  const boxX = sheetX + (sheetW - boxW) / 2;
  const boxY = sheetY + (sheetH - boxH) / 2;

  const overlapPx = Math.max(overlap * scale, 8);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FAF7F2] p-3">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Wrapping paper cutting blueprint: ${fmt(paperWidth)} by ${fmt(paperLength)}`}
      >
        <defs>
          <pattern
            id="paperGrid"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 16 0 L 0 0 0 16"
              fill="none"
              stroke="#E8DFD1"
              strokeWidth="0.7"
            />
          </pattern>
          <pattern
            id="overlapHatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="#C84B31"
              strokeWidth="1.5"
              strokeOpacity="0.35"
            />
          </pattern>
          <marker
            id="arrowPine"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1B5E4B" />
          </marker>
        </defs>

        {/* Subtle mat grid */}
        <rect
          x="8"
          y="8"
          width={svgW - 16}
          height={svgH - 16}
          rx="12"
          fill="url(#paperGrid)"
        />

        {/* Cut paper sheet */}
        <rect
          x={sheetX}
          y={sheetY}
          width={sheetW}
          height={sheetH}
          rx="3"
          fill="#FFFFFF"
          stroke="#1B5E4B"
          strokeWidth="2"
          className="transition-all duration-300"
        />

        {/* Seam overlap zone (standard & pleated) */}
        {style !== "diagonal" && (
          <rect
            x={sheetX + 1}
            y={sheetY + sheetH - overlapPx}
            width={sheetW - 2}
            height={Math.min(overlapPx, sheetH / 4)}
            fill="url(#overlapHatch)"
          />
        )}

        {/* Pleat guide lines for pleated wrap */}
        {style === "pleated" && (
          <g opacity="0.85">
            <line
              x1={sheetX}
              y1={sheetY + sheetH * 0.32}
              x2={sheetX + sheetW}
              y2={sheetY + sheetH * 0.32}
              stroke="#C9963B"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <line
              x1={sheetX}
              y1={sheetY + sheetH * 0.38}
              x2={sheetX + sheetW}
              y2={sheetY + sheetH * 0.38}
              stroke="#C9963B"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
          </g>
        )}

        {/* Fold lines for standard / pleated */}
        {style !== "diagonal" && (
          <g stroke="#1B5E4B" strokeOpacity="0.3" strokeDasharray="4 4">
            <line x1={boxX} y1={sheetY} x2={boxX} y2={sheetY + sheetH} />
            <line
              x1={boxX + boxW}
              y1={sheetY}
              x2={boxX + boxW}
              y2={sheetY + sheetH}
            />
            <line x1={sheetX} y1={boxY} x2={sheetX + sheetW} y2={boxY} />
            <line
              x1={sheetX}
              y1={boxY + boxH}
              x2={sheetX + sheetW}
              y2={boxY + boxH}
            />
          </g>
        )}

        {/* Box footprint */}
        {style === "diagonal" ? (
          <g
            transform={`rotate(45 ${svgW / 2} ${svgH / 2})`}
            className="transition-all duration-300"
          >
            <rect
              x={svgW / 2 - boxW / 2}
              y={svgH / 2 - boxH / 2}
              width={boxW}
              height={boxH}
              rx="3"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="1.8"
            />
            <text
              x={svgW / 2}
              y={svgH / 2 - 4}
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              BOX (45°)
            </text>
            <text
              x={svgW / 2}
              y={svgH / 2 + 10}
              textAnchor="middle"
              className="fill-[#56615B] text-[9px] font-mono"
            >
              {fmt(longSide)} × {fmt(shortSide)}
            </text>
          </g>
        ) : (
          <g className="transition-all duration-300">
            <rect
              x={boxX}
              y={boxY}
              width={boxW}
              height={boxH}
              rx="3"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="1.8"
            />
            <text
              x={svgW / 2}
              y={svgH / 2 - 4}
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              BOX FACE-DOWN
            </text>
            <text
              x={svgW / 2}
              y={svgH / 2 + 10}
              textAnchor="middle"
              className="fill-[#56615B] text-[9px] font-mono"
            >
              {fmt(longSide)} × {fmt(shortSide)}
            </text>
          </g>
        )}

        {/* Top dimension line: Paper Length */}
        <g>
          <line
            x1={sheetX}
            y1={sheetY - 20}
            x2={sheetX + sheetW}
            y2={sheetY - 20}
            stroke="#1B5E4B"
            strokeWidth="1.3"
            markerStart="url(#arrowPine)"
            markerEnd="url(#arrowPine)"
          />
          <rect
            x={svgW / 2 - 48}
            y={sheetY - 31}
            width="96"
            height="20"
            rx="10"
            fill="#1B5E4B"
          />
          <text
            x={svgW / 2}
            y={sheetY - 18}
            textAnchor="middle"
            className="fill-white text-[10.5px] font-mono font-semibold"
          >
            {fmt(paperLength)}
          </text>
        </g>

        {/* Left dimension line: Paper Width */}
        <g>
          <line
            x1={sheetX - 22}
            y1={sheetY}
            x2={sheetX - 22}
            y2={sheetY + sheetH}
            stroke="#1B5E4B"
            strokeWidth="1.3"
            markerStart="url(#arrowPine)"
            markerEnd="url(#arrowPine)"
          />
          <g transform={`translate(${sheetX - 38}, ${svgH / 2}) rotate(-90)`}>
            <rect
              x="-44"
              y="-10"
              width="88"
              height="20"
              rx="10"
              fill="#1B5E4B"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              className="fill-white text-[10.5px] font-mono font-semibold"
            >
              {fmt(paperWidth)}
            </text>
          </g>
        </g>

        {/* End overhang callout (standard / pleated) */}
        {style !== "diagonal" && boxX - sheetX > 22 && (
          <g>
            <line
              x1={sheetX + 3}
              y1={sheetY + sheetH + 16}
              x2={boxX - 2}
              y2={sheetY + sheetH + 16}
              stroke="#C84B31"
              strokeWidth="1.3"
            />
            <text
              x={(sheetX + boxX) / 2}
              y={sheetY + sheetH + 30}
              textAnchor="middle"
              className="fill-[#C84B31] text-[9.5px] font-mono font-medium"
            >
              End: {fmt(endOverhang)}
            </text>
          </g>
        )}

        {/* Seam overlap legend */}
        {style !== "diagonal" && (
          <text
            x={sheetX + sheetW}
            y={sheetY + sheetH + 29}
            textAnchor="end"
            className="fill-[#56615B] text-[9.5px]"
          >
            Hatched edge = {fmt(overlap)} seam overlap
          </text>
        )}

        {style === "diagonal" && (
          <text
            x={svgW / 2}
            y={sheetY + sheetH + 26}
            textAnchor="middle"
            className="fill-[#56615B] text-[10px]"
          >
            Square sheet — fold all 4 corners diagonally over the box
          </text>
        )}
      </svg>
    </div>
  );
}
