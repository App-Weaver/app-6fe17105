"use client";

import React from "react";
import { StepIllustrationType } from "@/lib/wrapping";

interface Props {
  type: StepIllustrationType;
}

export function StepIllustrationSvg({ type }: Props) {
  return (
    <div className="flex h-44 w-full items-center justify-center rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] p-3">
      <svg
        viewBox="0 0 280 150"
        className="h-full w-full max-w-[260px] select-none"
        aria-hidden="true"
      >
        <defs>
          <marker
            id="stepArrow"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#C84B31" />
          </marker>
        </defs>

        {type === "measure-cut" && (
          <g>
            {/* Paper roll on left */}
            <rect
              x="28"
              y="32"
              width="20"
              height="86"
              rx="10"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            <ellipse
              cx="38"
              cy="32"
              rx="10"
              ry="4"
              fill="#FAF7F2"
              stroke="#1B5E4B"
              strokeWidth="1.8"
            />
            {/* Unrolled sheet */}
            <rect
              x="44"
              y="32"
              width="178"
              height="86"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Cut line */}
            <line
              x1="222"
              y1="22"
              x2="222"
              y2="132"
              stroke="#C84B31"
              strokeWidth="2"
              strokeDasharray="5 4"
              className="animate-dash-flow"
            />
            {/* Scissors icon hint */}
            <circle
              cx="236"
              cy="40"
              r="5"
              fill="none"
              stroke="#C84B31"
              strokeWidth="1.8"
            />
            <circle
              cx="248"
              cy="40"
              r="5"
              fill="none"
              stroke="#C84B31"
              strokeWidth="1.8"
            />
            <line
              x1="239"
              y1="44"
              x2="222"
              y2="62"
              stroke="#C84B31"
              strokeWidth="1.8"
            />
            <line
              x1="245"
              y1="44"
              x2="222"
              y2="52"
              stroke="#C84B31"
              strokeWidth="1.8"
            />
            {/* Ruler ticks along bottom */}
            <line
              x1="48"
              y1="128"
              x2="218"
              y2="128"
              stroke="#1B5E4B"
              strokeWidth="1.4"
            />
            <text
              x="133"
              y="143"
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              Measure &amp; cut clean edges
            </text>
          </g>
        )}

        {type === "center-box" && (
          <g>
            {/* Paper sheet */}
            <rect
              x="34"
              y="22"
              width="212"
              height="106"
              rx="4"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Equal overhang guides */}
            <line
              x1="38"
              y1="75"
              x2="86"
              y2="75"
              stroke="#C84B31"
              strokeWidth="1.5"
              markerStart="url(#stepArrow)"
              markerEnd="url(#stepArrow)"
            />
            <line
              x1="194"
              y1="75"
              x2="242"
              y2="75"
              stroke="#C84B31"
              strokeWidth="1.5"
              markerStart="url(#stepArrow)"
              markerEnd="url(#stepArrow)"
            />
            {/* Centered box */}
            <rect
              x="88"
              y="46"
              width="104"
              height="58"
              rx="4"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            <text
              x="140"
              y="72"
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              BOX
            </text>
            <text
              x="140"
              y="86"
              textAnchor="middle"
              className="fill-[#56615B] text-[9px]"
            >
              (upside down)
            </text>
          </g>
        )}

        {type === "center-diagonal" && (
          <g>
            <rect
              x="80"
              y="15"
              width="120"
              height="120"
              rx="4"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            <g transform="rotate(45 140 75)">
              <rect
                x="108"
                y="51"
                width="64"
                height="48"
                rx="3"
                fill="#E6F2EE"
                stroke="#1B5E4B"
                strokeWidth="2"
              />
            </g>
            <text
              x="140"
              y="78"
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              45°
            </text>
            <path
              d="M 88 23 L 110 45"
              stroke="#C84B31"
              strokeWidth="1.6"
              markerEnd="url(#stepArrow)"
            />
            <path
              d="M 192 127 L 170 105"
              stroke="#C84B31"
              strokeWidth="1.6"
              markerEnd="url(#stepArrow)"
            />
          </g>
        )}

        {type === "fold-first-side" && (
          <g>
            {/* Base paper */}
            <rect
              x="44"
              y="32"
              width="192"
              height="94"
              rx="3"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="1.8"
            />
            {/* Box */}
            <rect
              x="76"
              y="46"
              width="128"
              height="66"
              rx="3"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Folded flap from bottom */}
            <rect
              x="76"
              y="74"
              width="128"
              height="38"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="1.8"
            />
            {/* Tape piece */}
            <rect
              x="130"
              y="68"
              width="20"
              height="12"
              rx="2"
              fill="#FBF4E4"
              stroke="#C9963B"
              strokeWidth="1.5"
            />
            {/* Fold arrow */}
            <path
              d="M 140 132 C 140 118, 140 108, 140 94"
              fill="none"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
          </g>
        )}

        {type === "fold-second-side" && (
          <g>
            <rect
              x="54"
              y="38"
              width="172"
              height="74"
              rx="4"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Top flap overlapping with hem */}
            <rect
              x="54"
              y="38"
              width="172"
              height="44"
              rx="3"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Hem line */}
            <line
              x1="54"
              y1="76"
              x2="226"
              y2="76"
              stroke="#C84B31"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            {/* Tape */}
            <rect
              x="126"
              y="76"
              width="28"
              height="12"
              rx="2"
              fill="#FBF4E4"
              stroke="#C9963B"
              strokeWidth="1.5"
            />
            <path
              d="M 140 18 L 140 52"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
            <text
              x="140"
              y="130"
              textAnchor="middle"
              className="fill-[#56615B] text-[9.5px]"
            >
              Fold hem inward for a crisp seam
            </text>
          </g>
        )}

        {type === "make-pleats" && (
          <g>
            <rect
              x="36"
              y="26"
              width="208"
              height="96"
              rx="4"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Pleat bands */}
            <rect x="37" y="54" width="206" height="12" fill="#E6F2EE" />
            <rect x="37" y="72" width="206" height="12" fill="#D2E6DF" />
            <line
              x1="36"
              y1="54"
              x2="244"
              y2="54"
              stroke="#1B5E4B"
              strokeWidth="1.5"
            />
            <line
              x1="36"
              y1="66"
              x2="244"
              y2="66"
              stroke="#C9963B"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <line
              x1="36"
              y1="72"
              x2="244"
              y2="72"
              stroke="#1B5E4B"
              strokeWidth="1.5"
            />
            <line
              x1="36"
              y1="84"
              x2="244"
              y2="84"
              stroke="#C9963B"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x="140"
              y="138"
              textAnchor="middle"
              className="fill-[#1B5E4B] text-[10px] font-semibold"
            >
              Two crisp accordion pleats
            </text>
          </g>
        )}

        {type === "diagonal-fold-corners" && (
          <g>
            <rect
              x="76"
              y="38"
              width="128"
              height="74"
              rx="4"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Folded bottom triangle */}
            <polygon
              points="76,112 204,112 140,60"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect
              x="131"
              y="55"
              width="18"
              height="11"
              rx="2"
              fill="#FBF4E4"
              stroke="#C9963B"
              strokeWidth="1.5"
            />
            <path
              d="M 140 136 L 140 82"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
          </g>
        )}

        {type === "crease-end-triangles" && (
          <g>
            {/* End face of box */}
            <rect
              x="64"
              y="36"
              width="152"
              height="76"
              rx="3"
              fill="#E6F2EE"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Top flap pressed down */}
            <polygon
              points="64,36 216,36 190,74 90,74"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Side inward triangles */}
            <polygon
              points="64,36 90,74 64,112"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="216,36 190,74 216,112"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Push inward arrows */}
            <path
              d="M 38 74 L 60 74"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
            <path
              d="M 242 74 L 220 74"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
            <text
              x="140"
              y="132"
              textAnchor="middle"
              className="fill-[#56615B] text-[9.5px]"
            >
              Crease 45° wings flat against end
            </text>
          </g>
        )}

        {type === "fold-end-flaps" && (
          <g>
            <rect
              x="64"
              y="36"
              width="152"
              height="76"
              rx="3"
              fill="#D2E6DF"
              stroke="#1B5E4B"
              strokeWidth="2"
            />
            {/* Bottom trapezoid folded up */}
            <polygon
              points="64,112 216,112 192,48 88,48"
              fill="#FFFFFF"
              stroke="#1B5E4B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Tape */}
            <rect
              x="128"
              y="42"
              width="24"
              height="12"
              rx="2"
              fill="#FBF4E4"
              stroke="#C9963B"
              strokeWidth="1.5"
            />
            {/* Up arrow */}
            <path
              d="M 140 132 L 140 76"
              stroke="#C84B31"
              strokeWidth="2"
              markerEnd="url(#stepArrow)"
            />
          </g>
        )}

        {type === "finish-ribbon" && (
          <g>
            {/* Finished gift box */}
            <rect
              x="68"
              y="44"
              width="144"
              height="82"
              rx="6"
              fill="#1B5E4B"
              stroke="#144738"
              strokeWidth="2"
            />
            {/* Crossed ribbon */}
            <rect x="131" y="44" width="18" height="82" fill="#C84B31" />
            <rect x="68" y="76" width="144" height="18" fill="#C84B31" />
            {/* Bow */}
            <path
              d="M 140 44 C 122 22, 98 28, 108 42 C 115 50, 132 46, 140 44 Z"
              fill="#E8B85C"
              stroke="#C9963B"
              strokeWidth="1.8"
            />
            <path
              d="M 140 44 C 158 22, 182 28, 172 42 C 165 50, 148 46, 140 44 Z"
              fill="#E8B85C"
              stroke="#C9963B"
              strokeWidth="1.8"
            />
            <circle cx="140" cy="44" r="6" fill="#C84B31" />
          </g>
        )}
      </svg>
    </div>
  );
}
