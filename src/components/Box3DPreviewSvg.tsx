"use client";

import React from "react";
import { Unit, formatMeasure } from "@/lib/wrapping";

interface Props {
  length: number;
  width: number;
  height: number;
  unit: Unit;
}

export function Box3DPreviewSvg({ length, width, height, unit }: Props) {
  const L = Math.max(length || 1, 0.5);
  const W = Math.max(width || 1, 0.5);
  const H = Math.max(height || 0.5, 0.25);
  const fmt = (v: number) => formatMeasure(v, unit);

  // Normalize proportions gently so very flat or tall boxes still read cleanly
  const maxDim = Math.max(L, W, H, 1);
  const nL = Math.max((L / maxDim) * 76, 26);
  const nW = Math.max((W / maxDim) * 58, 22);
  const nH = Math.max((H / maxDim) * 56, 14);

  // Isometric projection vectors
  const cos30 = 0.866;
  const sin30 = 0.5;

  const cx = 110;
  const cy = 96;

  // Front-bottom-most vertex
  const p0 = { x: cx, y: cy + nH * 0.45 };
  // Right-bottom (along Length)
  const pL = { x: p0.x + nL * cos30, y: p0.y - nL * sin30 };
  // Left-bottom (along Width)
  const pW = { x: p0.x - nW * cos30, y: p0.y - nW * sin30 };
  // Top vertices
  const t0 = { x: p0.x, y: p0.y - nH };
  const tL = { x: pL.x, y: pL.y - nH };
  const tW = { x: pW.x, y: pW.y - nH };
  const tBack = {
    x: t0.x + (tL.x - t0.x) + (tW.x - t0.x),
    y: t0.y + (tL.y - t0.y) + (tW.y - t0.y),
  };

  const pts = (arr: { x: number; y: number }[]) =>
    arr.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox="0 0 220 156"
      className="h-36 w-full select-none"
      role="img"
      aria-label={`3D box preview: ${fmt(L)} long, ${fmt(W)} wide, ${fmt(H)} tall`}
    >
      {/* Ground shadow */}
      <polygon
        points={pts([
          { x: p0.x, y: p0.y + 6 },
          { x: pL.x + 4, y: pL.y + 6 },
          { x: tBack.x + 4, y: tBack.y + nH + 6 },
          { x: pW.x - 4, y: pW.y + 6 },
        ])}
        fill="#1B5E4B"
        opacity="0.08"
      />

      {/* Top face */}
      <polygon
        points={pts([t0, tL, tBack, tW])}
        fill="#FAF7F2"
        stroke="#1B5E4B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Left face (Width x Height) */}
      <polygon
        points={pts([pW, p0, t0, tW])}
        fill="#E6F2EE"
        stroke="#1B5E4B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Right face (Length x Height) */}
      <polygon
        points={pts([p0, pL, tL, t0])}
        fill="#D2E6DF"
        stroke="#1B5E4B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Ribbon accent hint across top */}
      <line
        x1={(t0.x + tW.x) / 2}
        y1={(t0.y + tW.y) / 2}
        x2={(tL.x + tBack.x) / 2}
        y2={(tL.y + tBack.y) / 2}
        stroke="#C84B31"
        strokeWidth="3.5"
        strokeOpacity="0.65"
      />
      <line
        x1={(t0.x + tL.x) / 2}
        y1={(t0.y + tL.y) / 2}
        x2={(tW.x + tBack.x) / 2}
        y2={(tW.y + tBack.y) / 2}
        stroke="#C84B31"
        strokeWidth="3.5"
        strokeOpacity="0.65"
      />

      {/* Dimension labels */}
      <text
        x={(p0.x + pL.x) / 2 + 10}
        y={(p0.y + pL.y) / 2 + 14}
        textAnchor="middle"
        className="fill-[#1B5E4B] text-[9.5px] font-mono font-semibold"
      >
        L: {fmt(L)}
      </text>
      <text
        x={(p0.x + pW.x) / 2 - 12}
        y={(p0.y + pW.y) / 2 + 14}
        textAnchor="middle"
        className="fill-[#1B5E4B] text-[9.5px] font-mono font-semibold"
      >
        W: {fmt(W)}
      </text>
      <text
        x={pL.x + 16}
        y={(pL.y + tL.y) / 2 + 3}
        textAnchor="start"
        className="fill-[#C84B31] text-[9.5px] font-mono font-semibold"
      >
        H: {fmt(H)}
      </text>
    </svg>
  );
}
