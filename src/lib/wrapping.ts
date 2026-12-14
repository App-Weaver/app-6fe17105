export type Unit = "in" | "cm";

export type WrapStyle = "standard" | "diagonal" | "pleated";

export type OverlapPreset = "tight" | "standard" | "generous";

export interface BoxDimensions {
  length: number;
  width: number;
  height: number;
  unit: Unit;
  style: WrapStyle;
  overlapPreset: OverlapPreset;
  rollWidth: number;
}

export interface BoxPreset {
  id: string;
  name: string;
  subtitle: string;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
}

export interface RollFitInfo {
  fits: boolean;
  pullLength: number;
  trimWidth: number;
  rotated: boolean;
  wastePercent: number;
  note: string;
}

export type StepIllustrationType =
  | "measure-cut"
  | "center-box"
  | "center-diagonal"
  | "fold-first-side"
  | "fold-second-side"
  | "make-pleats"
  | "diagonal-fold-corners"
  | "crease-end-triangles"
  | "fold-end-flaps"
  | "finish-ribbon";

export interface WrappingStep {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  details: string;
  tip: string;
  measurementCallout?: string;
  illustration: StepIllustrationType;
}

export interface WrappingPlan {
  dimensions: BoxDimensions;
  longSide: number;
  shortSide: number;
  height: number;
  overlap: number;
  paperWidth: number;
  paperLength: number;
  endOverhang: number;
  pleatDepth: number;
  paperArea: number;
  ribbonLength: number;
  tapePieces: number;
  estimatedMinutes: number;
  rollFit: RollFitInfo;
  steps: WrappingStep[];
}

export const BOX_PRESETS: BoxPreset[] = [
  {
    id: "shirt-box",
    name: "Shirt Box",
    subtitle: "Apparel & sweaters",
    lengthIn: 14,
    widthIn: 9.5,
    heightIn: 2,
  },
  {
    id: "shoebox",
    name: "Shoebox",
    subtitle: "Sneakers & medium gifts",
    lengthIn: 13,
    widthIn: 8,
    heightIn: 5,
  },
  {
    id: "hardcover-book",
    name: "Hardcover Book",
    subtitle: "Books & journals",
    lengthIn: 9.5,
    widthIn: 6.5,
    heightIn: 1.5,
  },
  {
    id: "cube-gift",
    name: "Candle / Mug Cube",
    subtitle: "Square gift box",
    lengthIn: 5.5,
    widthIn: 5.5,
    heightIn: 5.5,
  },
  {
    id: "board-game",
    name: "Board Game",
    subtitle: "Wide flat box",
    lengthIn: 16,
    widthIn: 11,
    heightIn: 3,
  },
  {
    id: "jewelry-box",
    name: "Jewelry Box",
    subtitle: "Small keepsake box",
    lengthIn: 4,
    widthIn: 3,
    heightIn: 1.5,
  },
];

export const WRAP_STYLES: {
  id: WrapStyle;
  name: string;
  tagline: string;
  difficulty: "Easy" | "Intermediate" | "Crafty";
}[] = [
  {
    id: "standard",
    name: "Classic Box Wrap",
    tagline: "Crisp hospital corners — reliable for every box size.",
    difficulty: "Easy",
  },
  {
    id: "diagonal",
    name: "Diagonal (Japanese)",
    tagline: "Minimal tape and sleek corners; saves paper on cubes.",
    difficulty: "Intermediate",
  },
  {
    id: "pleated",
    name: "Pleated Envelope",
    tagline: "Tailored front pleats that hold a gift tag or sprig.",
    difficulty: "Crafty",
  },
];

export function roundMeasure(value: number, unit: Unit): number {
  if (unit === "in") {
    return Math.round(value * 4) / 4; // nearest quarter inch
  }
  return Math.round(value * 2) / 2; // nearest 0.5 cm
}

export function formatMeasure(value: number, unit: Unit): string {
  const rounded = roundMeasure(value, unit);
  if (unit === "in") {
    const whole = Math.floor(rounded);
    const frac = rounded - whole;
    if (Math.abs(frac) < 0.01) return `${whole}"`;
    if (Math.abs(frac - 0.25) < 0.01) return whole > 0 ? `${whole}¼"` : `¼"`;
    if (Math.abs(frac - 0.5) < 0.01) return whole > 0 ? `${whole}½"` : `½"`;
    if (Math.abs(frac - 0.75) < 0.01) return whole > 0 ? `${whole}¾"` : `¾"`;
    return `${rounded.toFixed(1)}"`;
  }
  const formatted = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
  return `${formatted} cm`;
}

export function formatPlainMeasure(value: number, unit: Unit): string {
  const rounded = roundMeasure(value, unit);
  const str = Number.isInteger(rounded) ? `${rounded}` : `${rounded}`;
  return unit === "in" ? `${str} in` : `${str} cm`;
}

export function convertUnitValue(value: number, from: Unit, to: Unit): number {
  if (from === to) return value;
  if (from === "in" && to === "cm") {
    return Math.round(value * 2.54 * 10) / 10;
  }
  return Math.round((value / 2.54) * 4) / 4;
}

export function getOverlapAmount(preset: OverlapPreset, unit: Unit): number {
  if (unit === "in") {
    if (preset === "tight") return 1;
    if (preset === "generous") return 2;
    return 1.5;
  }
  if (preset === "tight") return 2.5;
  if (preset === "generous") return 5;
  return 4;
}

function computeRollFit(
  paperWidth: number,
  paperLength: number,
  rollWidth: number,
  unit: Unit
): RollFitInfo {
  const safeRoll = Math.max(rollWidth, 1);
  const fitsNormal = paperWidth <= safeRoll;
  const fitsRotated = paperLength <= safeRoll;

  if (fitsNormal && fitsRotated) {
    // Choose the orientation that pulls less length off the roll
    const rotate = paperWidth < paperLength;
    const pullLength = rotate ? paperWidth : paperLength;
    const trimWidth = rotate ? paperLength : paperWidth;
    const wastePercent = Math.max(
      0,
      Math.round(((safeRoll - trimWidth) / safeRoll) * 100)
    );
    return {
      fits: true,
      pullLength,
      trimWidth,
      rotated: rotate,
      wastePercent,
      note: `Fits on your ${formatMeasure(safeRoll, unit)} roll. Unroll ${formatMeasure(pullLength, unit)} and trim width to ${formatMeasure(trimWidth, unit)}.`,
    };
  }

  if (fitsNormal) {
    const wastePercent = Math.max(
      0,
      Math.round(((safeRoll - paperWidth) / safeRoll) * 100)
    );
    return {
      fits: true,
      pullLength: paperLength,
      trimWidth: paperWidth,
      rotated: false,
      wastePercent,
      note: `Fits on your ${formatMeasure(safeRoll, unit)} roll. Unroll ${formatMeasure(paperLength, unit)} and trim width to ${formatMeasure(paperWidth, unit)}.`,
    };
  }

  if (fitsRotated) {
    const wastePercent = Math.max(
      0,
      Math.round(((safeRoll - paperLength) / safeRoll) * 100)
    );
    return {
      fits: true,
      pullLength: paperWidth,
      trimWidth: paperLength,
      rotated: true,
      wastePercent,
      note: `Fits rotated on your ${formatMeasure(safeRoll, unit)} roll. Unroll ${formatMeasure(paperWidth, unit)} and trim width to ${formatMeasure(paperLength, unit)}.`,
    };
  }

  const extraNeeded = Math.min(paperWidth, paperLength) - safeRoll;
  return {
    fits: false,
    pullLength: Math.max(paperWidth, paperLength),
    trimWidth: Math.min(paperWidth, paperLength),
    rotated: false,
    wastePercent: 0,
    note: `Exceeds a ${formatMeasure(safeRoll, unit)} roll by ${formatMeasure(extraNeeded, unit)}. Join two strips with double-sided tape along the underside seam before wrapping.`,
  };
}

export function calculateWrappingPlan(input: BoxDimensions): WrappingPlan {
  const unit = input.unit;
  const L = Math.max(input.length || 0.5, 0.5);
  const W = Math.max(input.width || 0.5, 0.5);
  const H = Math.max(input.height || 0.25, 0.25);

  const longSide = Math.max(L, W);
  const shortSide = Math.min(L, W);
  const overlap = getOverlapAmount(input.overlapPreset, unit);
  const pleatDepth = unit === "in" ? 1 : 2.5;
  const endBuffer = unit === "in" ? 0.5 : 1.25;
  const endOverhang = roundMeasure(0.75 * H + endBuffer, unit);

  let paperWidth: number;
  let paperLength: number;
  let tapePieces: number;
  let estimatedMinutes: number;

  if (input.style === "diagonal") {
    const byLongAxis = (2 * longSide + 2 * H + overlap) / Math.SQRT2;
    const byCorners =
      (longSide + shortSide) / Math.SQRT2 + H * Math.SQRT2 + overlap * 0.5;
    const side = roundMeasure(Math.max(byLongAxis, byCorners), unit);
    paperWidth = side;
    paperLength = side;
    tapePieces = 4;
    estimatedMinutes = 4;
  } else if (input.style === "pleated") {
    paperWidth = roundMeasure(
      2 * shortSide + 2 * H + overlap + 4 * pleatDepth,
      unit
    );
    paperLength = roundMeasure(longSide + 2 * endOverhang, unit);
    tapePieces = 7;
    estimatedMinutes = 7;
  } else {
    paperWidth = roundMeasure(2 * shortSide + 2 * H + overlap, unit);
    paperLength = roundMeasure(longSide + 2 * endOverhang, unit);
    tapePieces = 6;
    estimatedMinutes = 5;
  }

  const paperArea = Math.round(paperWidth * paperLength);
  const bowAllowance = unit === "in" ? 24 : 60;
  const ribbonLength = roundMeasure(
    2 * longSide + 2 * shortSide + 4 * H + bowAllowance,
    unit
  );

  const rollFit = computeRollFit(
    paperWidth,
    paperLength,
    input.rollWidth,
    unit
  );

  const steps = buildSteps({
    unit,
    style: input.style,
    longSide,
    shortSide,
    height: H,
    overlap,
    paperWidth,
    paperLength,
    endOverhang,
    pleatDepth,
    ribbonLength,
    rollFit,
  });

  return {
    dimensions: {
      ...input,
      length: L,
      width: W,
      height: H,
    },
    longSide,
    shortSide,
    height: H,
    overlap,
    paperWidth,
    paperLength,
    endOverhang,
    pleatDepth,
    paperArea,
    ribbonLength,
    tapePieces,
    estimatedMinutes,
    rollFit,
    steps,
  };
}

interface StepBuilderArgs {
  unit: Unit;
  style: WrapStyle;
  longSide: number;
  shortSide: number;
  height: number;
  overlap: number;
  paperWidth: number;
  paperLength: number;
  endOverhang: number;
  pleatDepth: number;
  ribbonLength: number;
  rollFit: RollFitInfo;
}

function buildSteps(args: StepBuilderArgs): WrappingStep[] {
  const {
    unit,
    style,
    longSide,
    shortSide,
    height,
    overlap,
    paperWidth,
    paperLength,
    endOverhang,
    pleatDepth,
    ribbonLength,
    rollFit,
  } = args;

  const fmt = (n: number) => formatMeasure(n, unit);
  const hemFold = unit === "in" ? '½"' : "1.5 cm";
  const sideExtension = roundMeasure(
    (paperWidth - shortSide) / 2,
    unit
  );

  if (style === "diagonal") {
    return [
      {
        id: "cut-square",
        stepNumber: 1,
        title: "Cut a square sheet of wrapping paper",
        summary: `Cut a ${fmt(paperWidth)} × ${fmt(paperLength)} square.`,
        details: `Lay your wrapping paper pattern-side down on a flat surface. Measure and cut a crisp ${fmt(paperWidth)} square. ${rollFit.note}`,
        tip: "Use a sharp pair of scissors gliding smoothly rather than snipping to keep edges straight.",
        measurementCallout: `Cut sheet: ${fmt(paperWidth)} × ${fmt(paperLength)} square`,
        illustration: "measure-cut",
      },
      {
        id: "position-diagonal",
        stepNumber: 2,
        title: "Place the box diagonally at the center",
        summary: "Rotate the box 45° so its sides face the paper corners.",
        details: `Place your ${fmt(longSide)} × ${fmt(shortSide)} × ${fmt(height)} box upside down in the center of the square, rotated 45° like a diamond so each paper corner points straight out from a flat side of the box.`,
        tip: "If the box is rectangular, shift it slightly toward one corner if needed so all four corners reach past the center of the top face.",
        measurementCallout: `Box footprint: ${fmt(longSide)} × ${fmt(shortSide)} at 45°`,
        illustration: "center-diagonal",
      },
      {
        id: "fold-first-corner",
        stepNumber: 3,
        title: "Fold the first long-side corner up and over",
        summary: "Pull the bottom corner tightly up over the box and tape.",
        details: `Lift the paper corner facing the ${fmt(longSide)} side snugly up the ${fmt(height)} wall and flat onto the center of the box. Secure the tip with one small piece of tape.`,
        tip: "Crease the paper firmly along the bottom and top box edges with your thumb for razor-sharp corners.",
        measurementCallout: `Wall height: ${fmt(height)}`,
        illustration: "diagonal-fold-corners",
      },
      {
        id: "fold-side-corners",
        stepNumber: 4,
        title: "Fold the left and right corners inward",
        summary: "Tuck excess flaps flat against the sides as you fold.",
        details: `Bring the left corner snugly up its ${fmt(height)} side wall, smoothing the angled pleat tight against the corner, and lay the tip flat across the top. Repeat with the right corner and secure both with tape.`,
        tip: "Keep tension steady as you fold each corner so no air pockets form along the sides.",
        illustration: "fold-second-side",
      },
      {
        id: "close-final-corner",
        stepNumber: 5,
        title: "Fold the final corner cleanly to seal",
        summary: "Tuck the raw tip under for a tailored diagonal seam.",
        details: `Pull the final corner firmly up over the box. If the tip extends past the far edge, fold the tip inward by ${hemFold} so it forms a neat edge, then secure it with double-sided tape for an invisible finish.`,
        tip: "Double-sided tape tucked under the final triangular flap makes the wrap look completely tapeless.",
        measurementCallout: `Overlap allowance: ${fmt(overlap)}`,
        illustration: "fold-end-flaps",
      },
      {
        id: "finish-diagonal",
        stepNumber: 6,
        title: "Flip over and add ribbon (optional)",
        summary: "Turn the box right-side up and tie a bow.",
        details: `Flip the wrapped box over so the smooth seamless face is on top. Run a ${fmt(ribbonLength)} ribbon around the box, cross underneath, bring back to the top, and tie a crisp bow.`,
        tip: "Diagonal wraps already have a clean minimalist look — a thin twine or satin ribbon pairs especially well.",
        measurementCallout: `Ribbon length: ${fmt(ribbonLength)}`,
        illustration: "finish-ribbon",
      },
    ];
  }

  if (style === "pleated") {
    return [
      {
        id: "cut-pleated",
        stepNumber: 1,
        title: "Cut the wrapping paper with pleat allowance",
        summary: `Cut a ${fmt(paperWidth)} × ${fmt(paperLength)} sheet.`,
        details: `Measure and cut a ${fmt(paperWidth)} wide by ${fmt(paperLength)} long sheet of paper. This includes extra width for two decorative ${fmt(pleatDepth)} pleats across the front. ${rollFit.note}`,
        tip: "Medium-weight matte or kraft wrapping paper holds crisp pleats much better than thin glossy paper.",
        measurementCallout: `Cut sheet: ${fmt(paperWidth)} × ${fmt(paperLength)}`,
        illustration: "measure-cut",
      },
      {
        id: "fold-pleats",
        stepNumber: 2,
        title: "Pre-fold two decorative pleats across the sheet",
        summary: `Create two ${fmt(pleatDepth)} accordion pleats before placing the box.`,
        details: `With the pattern side facing up, fold a ${fmt(pleatDepth)} accordion pleat lengthwise about one-third across the ${fmt(paperWidth)} width. Repeat right beside it for a second matching pleat, creasing both sharply with a ruler or fingernail. Flip the sheet pattern-side down and tape the underside of the pleats lightly so they stay aligned.`,
        tip: "These pockets sit on the front of the finished gift — perfect for slipping in a gift card, handwritten note, or greenery sprig.",
        measurementCallout: `2 pleats × ${fmt(pleatDepth)} deep`,
        illustration: "make-pleats",
      },
      {
        id: "center-box-pleated",
        stepNumber: 3,
        title: "Center the box face-down over the pleats",
        summary: `Leave ${fmt(endOverhang)} extending past both ends.`,
        details: `Place the ${fmt(longSide)} × ${fmt(shortSide)} × ${fmt(height)} box upside down on the paper so the pleats run cleanly across the top face (currently facing down). Center the box lengthwise so ${fmt(endOverhang)} of paper extends beyond each ${fmt(shortSide)} end.`,
        tip: "Make sure the open side of your pleats faces toward the top or right of the gift so cards slide in naturally.",
        measurementCallout: `End overhang: ${fmt(endOverhang)} per side`,
        illustration: "center-box",
      },
      {
        id: "wrap-sides-pleated",
        stepNumber: 4,
        title: "Wrap the two long sides around the box",
        summary: `Bring both edges to the back with a ${fmt(overlap)} overlap.`,
        details: `Pull one side up the ${fmt(height)} wall and tape it flat to the back of the box. Fold a crisp ${hemFold} hem along the raw edge of the opposite side, pull it taut over the first side with about ${fmt(overlap)} overlap, and secure with double-sided tape.`,
        tip: "Keep tension gentle enough that the pleats on the front stay flat and don't pull open.",
        measurementCallout: `Seam overlap: ${fmt(overlap)}`,
        illustration: "fold-second-side",
      },
      {
        id: "crease-ends-pleated",
        stepNumber: 5,
        title: "Crease the open ends into crisp triangles",
        summary: "Push both side flaps inward against the box walls.",
        details: `At one open end, fold the top flap straight down flat against the ${fmt(height)} box face. Crease the left and right edges inward at 45° angles to form clean triangular wings on both sides.`,
        tip: "Run your thumb firmly along the box edges first — crisp creases make the end folds lie completely flat.",
        measurementCallout: `End wall height: ${fmt(height)}`,
        illustration: "crease-end-triangles",
      },
      {
        id: "seal-ends-pleated",
        stepNumber: 6,
        title: "Fold up the bottom flap and repeat on the far end",
        summary: "Tuck the bottom triangle tip and seal with tape.",
        details: `Fold the remaining bottom triangular flap up over the end face. If it extends past the top edge, fold the tip under by ${hemFold} so it sits flush, then tape it securely. Repeat steps 5 and 6 on the opposite end.`,
        tip: "Stand the box on its newly wrapped end to make folding the second end effortless.",
        illustration: "fold-end-flaps",
      },
      {
        id: "finish-pleated",
        stepNumber: 7,
        title: "Flip right-side up and style the pleats",
        summary: "Add a ribbon or tuck a note into the front pleat.",
        details: `Turn the gift over to reveal the tailored pleats. Tuck a gift tag or card right into the front pocket, or wrap a ${fmt(ribbonLength)} ribbon around the box off-center to complement the pleats.`,
        tip: "Keep the bow slightly to the side of the pleats so both details shine.",
        measurementCallout: `Ribbon length: ${fmt(ribbonLength)}`,
        illustration: "finish-ribbon",
      },
    ];
  }

  // Standard Classic Box Wrap
  return [
    {
      id: "measure-cut",
      stepNumber: 1,
      title: "Measure and cut your wrapping paper",
      summary: `Cut a ${fmt(paperWidth)} × ${fmt(paperLength)} sheet.`,
      details: `Roll out your wrapping paper pattern-side down on a clean, flat workspace. Mark and cut a rectangle measuring ${fmt(paperWidth)} wide by ${fmt(paperLength)} long. ${rollFit.note}`,
      tip: "If the paper curls, place heavy books on the corners or gently pull the sheet over the edge of a table to relax it.",
      measurementCallout: `Cut sheet: ${fmt(paperWidth)} × ${fmt(paperLength)}`,
      illustration: "measure-cut",
    },
    {
      id: "center-box",
      stepNumber: 2,
      title: "Place the box upside down in the center",
      summary: `Leave ${fmt(endOverhang)} at each end and ~${fmt(sideExtension)} on each side.`,
      details: `Set your ${fmt(longSide)} × ${fmt(shortSide)} × ${fmt(height)} box face-down (top facing the table) in the middle of the paper, with the ${fmt(longSide)} edges parallel to the ${fmt(paperLength)} side of the sheet. Check that about ${fmt(endOverhang)} of paper extends past each short end.`,
      tip: "Wrapping upside down guarantees the seam and tape stay hidden on the bottom of the finished gift.",
      measurementCallout: `End overhang: ${fmt(endOverhang)} on each end`,
      illustration: "center-box",
    },
    {
      id: "fold-first-side",
      stepNumber: 3,
      title: "Fold the first side up and tape it to the box",
      summary: "Pull the paper snugly up the side wall onto the box bottom.",
      details: `Lift one long edge of the paper straight up the ${fmt(height)} side wall and lay it flat across the bottom of the box. Pull it taut so there are no wrinkles along the side, and secure the middle with one piece of tape directly to the box.`,
      tip: "Taping this first flap directly to the box keeps the box from sliding while you wrap the second side.",
      measurementCallout: `Side height: ${fmt(height)}`,
      illustration: "fold-first-side",
    },
    {
      id: "fold-second-side",
      stepNumber: 4,
      title: "Hem and fold the opposite side across",
      summary: `Overlap the first side by ${fmt(overlap)} for a crisp seam.`,
      details: `Before folding the second side over, fold its raw cut edge inward by ${hemFold} to create a clean finished edge. Pull the paper tightly up the opposite ${fmt(height)} wall and across the bottom so it overlaps the first flap by about ${fmt(overlap)}, then tape securely.`,
      tip: "That tiny folded hem hides any slightly jagged scissor cuts and makes the seam look store-wrapped.",
      measurementCallout: `Overlap: ${fmt(overlap)} (with ${hemFold} hem)`,
      illustration: "fold-second-side",
    },
    {
      id: "crease-ends",
      stepNumber: 5,
      title: "Push in the sides at one open end",
      summary: "Crease crisp 45° triangles on both sides of the end face.",
      details: `Working on one open end, press the top flap straight down flat against the ${fmt(height)} end of the box. Use your fingers to push the left and right side edges inward along the box corners, creasing neat 45° triangular flaps flat against the end.`,
      tip: "Pinch the corners sharply between your thumb and forefinger — this is the secret to boutique-quality corners.",
      measurementCallout: `End face: ${fmt(shortSide)} × ${fmt(height)}`,
      illustration: "crease-end-triangles",
    },
    {
      id: "fold-end-flaps",
      stepNumber: 6,
      title: "Fold the bottom flap up, tape, and repeat",
      summary: "Close the end cleanly, then repeat on the opposite side.",
      details: `Fold the bottom trapezoidal flap straight up over the creased end face. If the edge extends beyond the top of the box, fold the tip inward so it sits flush with the edge, then secure with a small strip of tape (or double-sided tape underneath). Stand the box on its wrapped end and repeat steps 5 and 6 for the other side.`,
      tip: "Use double-sided tape just inside the final flap edge for an invisible, seamless finish.",
      illustration: "fold-end-flaps",
    },
    {
      id: "finish-ribbon",
      stepNumber: 7,
      title: "Flip right-side up and finish with ribbon",
      summary: `Tie a classic crossed bow with ${fmt(ribbonLength)} of ribbon.`,
      details: `Flip the box over so the clean top faces up. Place the center of a ${fmt(ribbonLength)} ribbon on top, wrap it underneath, twist 90° so it crosses at the bottom, bring both ends back to the top, and tie a neat bow. Trim the ribbon tails at an angle so they don't fray.`,
      tip: "Run your thumb along all 12 edges of the wrapped box one last time to sharpen the silhouette.",
      measurementCallout: `Ribbon needed: ${fmt(ribbonLength)}`,
      illustration: "finish-ribbon",
    },
  ];
}

export function formatPlanAsText(plan: WrappingPlan): string {
  const { unit, length, width, height, style } = plan.dimensions;
  const fmt = (n: number) => formatMeasure(n, unit);
  const styleLabel =
    WRAP_STYLES.find((s) => s.id === style)?.name ?? "Classic Box Wrap";

  const lines = [
    `WrapCraft Guide — ${styleLabel}`,
    `Box Size: ${fmt(length)} × ${fmt(width)} × ${fmt(height)}`,
    `Cut Paper Sheet: ${fmt(plan.paperWidth)} × ${fmt(plan.paperLength)}`,
    `Ribbon Estimate: ${fmt(plan.ribbonLength)} | Tape Strips: ~${plan.tapePieces}`,
    `Roll Fit: ${plan.rollFit.note}`,
    "",
    "Step-by-Step Instructions:",
    ...plan.steps.map(
      (step) =>
        `${step.stepNumber}. ${step.title}\n   ${step.details}\n   Tip: ${step.tip}`
    ),
  ];

  return lines.join("\n");
}
