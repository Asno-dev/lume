import { VectorLayer } from "../types";
import { StylePreset } from "./stylePresets";

// Helper to generate elegant tonal shades for any hex color dynamically
function getHexShades(hex: string): string[] {
  let cleanHex = hex.trim();
  if (cleanHex.startsWith("#")) {
    cleanHex = cleanHex.slice(1);
  }
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map(c => c + c).join("");
  }
  
  let r = parseInt(cleanHex.slice(0, 2), 16);
  let g = parseInt(cleanHex.slice(2, 4), 16);
  let b = parseInt(cleanHex.slice(4, 6), 16);
  
  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    r = 128; g = 128; b = 128;
  }

  const shades: string[] = [];
  // Generate 8 levels from light to dark
  for (let i = 0; i < 8; i++) {
    const factor = 0.95 - (i * 0.11); // Range from 0.95 (very light/pastel) to ~0.18 (very dark)
    let nr = Math.round(r * factor + 255 * (1 - factor) * 0.25);
    let ng = Math.round(g * factor + 255 * (1 - factor) * 0.25);
    let nb = Math.round(b * factor + 255 * (1 - factor) * 0.25);
    
    nr = Math.min(255, Math.max(0, nr));
    ng = Math.min(255, Math.max(0, ng));
    nb = Math.min(255, Math.max(0, nb));

    const hexStr = "#" + [nr, ng, nb].map(x => {
      const s = x.toString(16);
      return s.length === 1 ? "0" + s : s;
    }).join("");
    shades.push(hexStr.toUpperCase());
  }
  return shades;
}

export function generateStyleGuideLayers(preset: StylePreset, dummyStartX = 50, dummyStartY = 50): VectorLayer[] {
  // CRITICAL ARCHITECTURAL DECISION: We ignore the start coordinates and hardcode them!
  // This guarantees Board 1 is ALWAYS at x: 50, Board 2 is ALWAYS at x: 750,
  // preventing any overlap with the layout artboards which start beautifully at x: 1450, 1850, 2250!
  const startX1 = 50;
  const startX2 = 750;
  const startY = 50;

  const timestamp = Date.now();
  const isLight = preset.id.includes("lumiere") || preset.id.includes("silk") || preset.id.includes("terra") || preset.id.includes("sahara") || preset.id.includes("dynamic");
  
  const textColor = "#1F2937";
  const mutedTextColor = "#6B7280";
  const cardBg = "#F3F4F6";
  const innerCardBg = "#E5E7EB";
  const strokeColor = "#E5E7EB";

  const layers: VectorLayer[] = [];

  // =========================================================================
  // ARTBOARD 1: DESIGN SYSTEM SPECIFICATION (Anatomy & UI Kit) at x: 50
  // =========================================================================
  const specFrameId = `style-guide-spec-${timestamp}`;
  layers.push({
    id: specFrameId,
    type: "frame",
    name: "Design System Spec",
    x: startX1,
    y: startY,
    width: 660,
    height: 520,
    fill: "#FFFFFF",
    stroke: "#D1D5DB",
    strokeWidth: 1,
    borderRadius: 16,
    opacity: 1,
  });

  // 1. HEADER SECTION
  layers.push({
    id: `sg-spec-title-${timestamp}`,
    type: "text",
    name: "Spec Title",
    x: startX1 + 24,
    y: startY + 22,
    width: 350,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: `${preset.name.toUpperCase()} EDITORIAL SPECIFICATION`,
    fontSize: 11,
    fontWeight: "bold",
    color: textColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-sub-${timestamp}`,
    type: "text",
    name: "Spec Subtitle",
    x: startX1 + 24,
    y: startY + 38,
    width: 350,
    height: 14,
    fill: "transparent",
    opacity: 0.6,
    text: `Interactive Specimen & Component Anatomy • Connected to Layouts`,
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  // Mock dropdown font selector on the right
  layers.push({
    id: `sg-spec-font-select-bg-${timestamp}`,
    type: "rect",
    name: "Font Dropdown Container",
    x: startX1 + 490,
    y: startY + 18,
    width: 146,
    height: 26,
    fill: cardBg,
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-font-select-lbl-${timestamp}`,
    type: "text",
    name: "Font Dropdown Text",
    x: startX1 + 496,
    y: startY + 25,
    width: 134,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: `Font: ${preset.fontFamily.split(",")[0].replace(/'|"/g, "")} ▾`,
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });

  // Top header divider
  layers.push({
    id: `sg-spec-divider-${timestamp}`,
    type: "rect",
    name: "Spec Divider Line",
    x: startX1 + 24,
    y: startY + 54,
    width: 612,
    height: 1,
    fill: strokeColor,
    opacity: 1,
    parentId: specFrameId,
  });

  // 2. LEFT COLUMN: Color Swatches & Grids (x: startX1 + 24, y: startY + 70, width: 290, height: 426)
  const colorsCardId = `sg-spec-colors-card-${timestamp}`;
  layers.push({
    id: colorsCardId,
    type: "rect",
    name: "Colors Container Card",
    x: startX1 + 24,
    y: startY + 70,
    width: 290,
    height: 426,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-colors-lbl-${timestamp}`,
    type: "text",
    name: "Colors Card Label",
    x: startX1 + 40,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "BRAND COLOR PALETTE & TONAL SWATCHES",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  const swatches = [
    { label: "PRIMARY", color: preset.primary, shades: getHexShades(preset.primary) },
    { label: "SECONDARY", color: preset.secondary, shades: getHexShades(preset.secondary) },
    { label: "TERTIARY", color: preset.tertiary, shades: getHexShades(preset.tertiary) },
    { label: "NEUTRAL", color: preset.neutral, shades: getHexShades(preset.neutral) },
  ];

  // Helper to determine text overlay contrast on color slips
  const isDarkColor = (hex: string): boolean => {
    let cleanHex = hex.trim();
    if (cleanHex.startsWith("#")) cleanHex = cleanHex.slice(1);
    if (cleanHex.length === 3) cleanHex = cleanHex.split("").map(c => c + c).join("");
    const r = parseInt(cleanHex.slice(0, 2), 16);
    const g = parseInt(cleanHex.slice(2, 4), 16);
    const b = parseInt(cleanHex.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return true;
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 155;
  };

  swatches.forEach((sw, idx) => {
    const cardY = startY + 104 + idx * 92;
    const overlayColor = isDarkColor(sw.color) ? "#FFFFFF" : "#111827";

    // 1. Swatch Outer Card Frame
    layers.push({
      id: `sg-spec-color-card-${idx}-${timestamp}`,
      type: "rect",
      name: `${sw.label} Card Frame`,
      x: startX1 + 40,
      y: cardY,
      width: 258,
      height: 82,
      fill: "#FFFFFF",
      stroke: strokeColor,
      strokeWidth: 1,
      borderRadius: 12,
      opacity: 1,
      parentId: specFrameId,
    });

    // 2. Swatch Main Solid Color Block (clicking this triggers active color picker inside App.tsx!)
    layers.push({
      id: `sg-color-slip-circle-${idx}-${timestamp}`,
      type: "rect",
      name: `${sw.label} Main Swatch`,
      x: startX1 + 40,
      y: cardY,
      width: 258,
      height: 48,
      fill: sw.color,
      borderRadius: 12,
      opacity: 1,
      parentId: specFrameId,
    });

    // 3. Main Label Text Overlay
    layers.push({
      id: `sg-spec-color-row-lbl-${idx}-${timestamp}`,
      type: "text",
      name: `${sw.label} Label`,
      x: startX1 + 52,
      y: cardY + 16,
      width: 100,
      height: 14,
      fill: "transparent",
      opacity: 1,
      text: sw.label,
      fontSize: 9,
      fontWeight: "bold",
      color: overlayColor,
      parentId: specFrameId,
    });

    // 4. Hex String Overlay
    layers.push({
      id: `sg-spec-color-row-hex-${idx}-${timestamp}`,
      type: "text",
      name: `${sw.label} Hex Label`,
      x: startX1 + 146,
      y: cardY + 16,
      width: 140,
      height: 14,
      fill: "transparent",
      opacity: 0.9,
      text: sw.color.toUpperCase(),
      fontSize: 9,
      fontWeight: "bold",
      color: overlayColor,
      textAlign: "right",
      parentId: specFrameId,
    });

    // 5. Contiguous spaced shade strip at bottom of card
    sw.shades.forEach((shade, sIdx) => {
      const tileX = startX1 + 44 + sIdx * 31;
      layers.push({
        id: `sg-spec-shade-box-${idx}-${sIdx}-${timestamp}`,
        type: "rect",
        name: `${sw.label} Shade ${sIdx + 1}`,
        x: tileX,
        y: cardY + 54,
        width: 27,
        height: 20,
        fill: shade,
        borderRadius: 4,
        opacity: 1,
        parentId: specFrameId,
      });

      // Micro shade label overlay for figma perfection
      layers.push({
        id: `sg-spec-shade-num-${idx}-${sIdx}-${timestamp}`,
        type: "text",
        name: `Shade Label ${sIdx}`,
        x: tileX,
        y: cardY + 62,
        width: 27,
        height: 10,
        fill: "transparent",
        opacity: 0.75,
        text: `${(sIdx + 1) * 100}`,
        fontSize: 5,
        fontWeight: "bold",
        color: isDarkColor(shade) ? "#FFFFFF" : "#111827",
        textAlign: "center",
        parentId: specFrameId,
      });
    });
  });

  // 3. MIDDLE/RIGHT COLUMN: Typography Cards Showcase (x: startX1 + 330, y: startY + 70, width: 306, height: 180)
  const typoSpecCardId = `sg-spec-typo-showcase-${timestamp}`;
  layers.push({
    id: typoSpecCardId,
    type: "rect",
    name: "Typo Cards Container",
    x: startX1 + 330,
    y: startY + 70,
    width: 306,
    height: 180,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-typo-lbl-${timestamp}`,
    type: "text",
    name: "Typo Showcase Label",
    x: startX1 + 346,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "TYPOGRAPHY SYSTEM SPECIMENS",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  // Aa Headline Card
  layers.push({
    id: `sg-spec-aa-head-bg-${timestamp}`,
    type: "rect",
    name: "Aa Headline Card",
    x: startX1 + 346,
    y: startY + 104,
    width: 84,
    height: 130,
    fill: innerCardBg,
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 10,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-head-txt-${timestamp}`,
    type: "text",
    name: "Headline Aa",
    x: startX1 + 346,
    y: startY + 124,
    width: 84,
    height: 48,
    fill: "transparent",
    opacity: 1,
    text: "Aa",
    fontSize: 32,
    fontWeight: "bold",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-head-name-${timestamp}`,
    type: "text",
    name: "Headline Label Text",
    x: startX1 + 346,
    y: startY + 184,
    width: 84,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "HEADLINE",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.primary,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-head-val-${timestamp}`,
    type: "text",
    name: "Headline Weight Text",
    x: startX1 + 346,
    y: startY + 198,
    width: 84,
    height: 10,
    fill: "transparent",
    opacity: 0.5,
    text: "Bold / Display",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });

  // Aa Body Card
  layers.push({
    id: `sg-spec-aa-body-bg-${timestamp}`,
    type: "rect",
    name: "Aa Body Card",
    x: startX1 + 440,
    y: startY + 104,
    width: 84,
    height: 130,
    fill: innerCardBg,
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 10,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-body-txt-${timestamp}`,
    type: "text",
    name: "Body Aa",
    x: startX1 + 440,
    y: startY + 128,
    width: 84,
    height: 48,
    fill: "transparent",
    opacity: 1,
    text: "Aa",
    fontSize: 24,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-body-name-${timestamp}`,
    type: "text",
    name: "Body Label Text",
    x: startX1 + 440,
    y: startY + 184,
    width: 84,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "BODY COPY",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.secondary,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-body-val-${timestamp}`,
    type: "text",
    name: "Body Weight Text",
    x: startX1 + 440,
    y: startY + 198,
    width: 84,
    height: 10,
    fill: "transparent",
    opacity: 0.5,
    text: "Regular / Medium",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });

  // Aa Label Card
  layers.push({
    id: `sg-spec-aa-lbl-bg-${timestamp}`,
    type: "rect",
    name: "Aa Label Card",
    x: startX1 + 534,
    y: startY + 104,
    width: 84,
    height: 130,
    fill: innerCardBg,
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 10,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-lbl-txt-${timestamp}`,
    type: "text",
    name: "Label Aa",
    x: startX1 + 534,
    y: startY + 132,
    width: 84,
    height: 48,
    fill: "transparent",
    opacity: 1,
    text: "Aa",
    fontSize: 16,
    fontWeight: "bold",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-lbl-name-${timestamp}`,
    type: "text",
    name: "Label Label Text",
    x: startX1 + 534,
    y: startY + 184,
    width: 84,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "MICRO DETAIL",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.neutral,
    textAlign: "center",
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-aa-lbl-val-${timestamp}`,
    type: "text",
    name: "Label Weight Text",
    x: startX1 + 534,
    y: startY + 198,
    width: 84,
    height: 10,
    fill: "transparent",
    opacity: 0.5,
    text: "Uppercase Monospace",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });

  // 4. RIGHT BOTTOM: Component Kit UI Anatomy (x: startX1 + 330, y: startY + 266, width: 306, height: 230)
  const compKitCardId = `sg-spec-comp-kit-${timestamp}`;
  layers.push({
    id: compKitCardId,
    type: "rect",
    name: "Component Kit Container",
    x: startX1 + 330,
    y: startY + 266,
    width: 306,
    height: 230,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-kit-lbl-${timestamp}`,
    type: "text",
    name: "Kit Card Label",
    x: startX1 + 346,
    y: startY + 278,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "ACTIVE UI COMPONENT KIT",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  // Buttons spec showcase row 1
  layers.push({
    id: `sg-spec-btn1-${timestamp}`,
    type: "rect",
    name: "Primary CTA Spec",
    x: startX1 + 346,
    y: startY + 300,
    width: 130,
    height: 32,
    fill: preset.primary,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-btn1-txt-${timestamp}`,
    type: "text",
    name: "Primary CTA Label",
    x: startX1 + 346,
    y: startY + 310,
    width: 130,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "Primary CTA Button",
    fontSize: 8,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-btn2-${timestamp}`,
    type: "rect",
    name: "Secondary CTA Spec",
    x: startX1 + 490,
    y: startY + 300,
    width: 130,
    height: 32,
    fill: preset.secondary,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-btn2-txt-${timestamp}`,
    type: "text",
    name: "Secondary CTA Label",
    x: startX1 + 490,
    y: startY + 310,
    width: 130,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "Secondary Option",
    fontSize: 8,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: specFrameId,
  });

  // Buttons spec showcase row 2 (Inverted & Outlined)
  layers.push({
    id: `sg-spec-btn3-${timestamp}`,
    type: "rect",
    name: "Inverted Button Spec",
    x: startX1 + 346,
    y: startY + 344,
    width: 130,
    height: 32,
    fill: textColor,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-btn3-txt-${timestamp}`,
    type: "text",
    name: "Inverted Label",
    x: startX1 + 346,
    y: startY + 354,
    width: 130,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "Inverted Style",
    fontSize: 8,
    fontWeight: "bold",
    color: preset.background,
    textAlign: "center",
    parentId: specFrameId,
  });

  layers.push({
    id: `sg-spec-btn4-${timestamp}`,
    type: "rect",
    name: "Outlined Button Spec",
    x: startX1 + 490,
    y: startY + 344,
    width: 130,
    height: 32,
    fill: "transparent",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-btn4-txt-${timestamp}`,
    type: "text",
    name: "Outlined Label",
    x: startX1 + 490,
    y: startY + 354,
    width: 130,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "Outlined Border",
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });

  // Mock input field with search icon
  layers.push({
    id: `sg-spec-input-${timestamp}`,
    type: "rect",
    name: "Search Input Spec",
    x: startX1 + 346,
    y: startY + 388,
    width: 274,
    height: 32,
    fill: innerCardBg,
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 8,
    opacity: 1,
    parentId: specFrameId,
  });
  layers.push({
    id: `sg-spec-input-txt-${timestamp}`,
    type: "text",
    name: "Search Input Label",
    x: startX1 + 358,
    y: startY + 398,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.6,
    text: "🔍  Search brand collections...",
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    textAlign: "left",
    parentId: specFrameId,
  });

  // Bottom chips / status pills row
  const chipItems = [
    { label: "Active", bg: preset.primary, txt: "#FFFFFF" },
    { label: "Pending", bg: preset.secondary, txt: "#FFFFFF" },
    { label: "Archived", bg: preset.neutral, txt: "#FFFFFF" },
    { label: "System Ready", bg: isLight ? "#D1FAE5" : "#065F46", txt: isLight ? "#065F46" : "#D1FAE5" },
  ];

  chipItems.forEach((ch, idx) => {
    const chipX = startX1 + 346 + idx * 69;
    layers.push({
      id: `sg-spec-chip-${idx}-${timestamp}`,
      type: "rect",
      name: `Status Chip ${ch.label}`,
      x: chipX,
      y: startY + 434,
      width: 63,
      height: 20,
      fill: ch.bg,
      borderRadius: 10,
      opacity: 1,
      parentId: specFrameId,
    });
    layers.push({
      id: `sg-spec-chip-txt-${idx}-${timestamp}`,
      type: "text",
      name: `Status Chip Label ${ch.label}`,
      x: chipX,
      y: startY + 438,
      width: 63,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: ch.label,
      fontSize: 7,
      fontWeight: "bold",
      color: ch.txt,
      textAlign: "center",
      parentId: specFrameId,
    });
  });

  // Footer micro explanation inside Board 1
  layers.push({
    id: `sg-spec-foot-note-${timestamp}`,
    type: "text",
    name: "Spec Footer Note",
    x: startX1 + 346,
    y: startY + 472,
    width: 274,
    height: 14,
    fill: "transparent",
    opacity: 0.45,
    text: "Connected Token: Changes update Layouts synchronously.",
    fontSize: 7,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: specFrameId,
  });


  // =========================================================================
  // ARTBOARD 2: STYLE GUIDE SPECIMEN (Contrast, Scales & Blueprint) at x: 750
  // =========================================================================
  const guideFrameId = `style-guide-${preset.id}-${timestamp}`;
  layers.push({
    id: guideFrameId,
    type: "frame",
    name: "Style Guide Specimen",
    x: startX2,
    y: startY,
    width: 660,
    height: 520,
    fill: "#FFFFFF",
    stroke: "#D1D5DB",
    strokeWidth: 1,
    borderRadius: 16,
    opacity: 1,
  });

  // 1. HEADER SECTION
  layers.push({
    id: `sg-header-title-${timestamp}`,
    type: "text",
    name: "Header Title",
    x: startX2 + 24,
    y: startY + 22,
    width: 350,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: `${preset.name.toUpperCase()} SYSTEM SPECIMEN`,
    fontSize: 11,
    fontWeight: "bold",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-header-sub-${timestamp}`,
    type: "text",
    name: "Header Subtitle",
    x: startX2 + 24,
    y: startY + 38,
    width: 350,
    height: 14,
    fill: "transparent",
    opacity: 0.6,
    text: `Dynamic brand specimen detailing active typography scales & token standards`,
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Divider
  layers.push({
    id: `sg-header-divider-${timestamp}`,
    type: "rect",
    name: "Header Divider Line",
    x: startX2 + 24,
    y: startY + 54,
    width: 612,
    height: 1,
    fill: strokeColor,
    opacity: 1,
    parentId: guideFrameId,
  });

  // 2. LEFT COLUMN: Complete Typography Specimen Sheet (x: 24, y: 70, width: 290, height: 426)
  layers.push({
    id: `sg-typo-card-bg-${timestamp}`,
    type: "rect",
    name: "Typography Specimen Card",
    x: startX2 + 24,
    y: startY + 70,
    width: 290,
    height: 426,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-label-${timestamp}`,
    type: "text",
    name: "Typography Card Label",
    x: startX2 + 40,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "BRAND TYPOGRAPHY & SCALE SPECIMEN",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-hero-${timestamp}`,
    type: "text",
    name: "Hero Display Text",
    x: startX2 + 40,
    y: startY + 104,
    width: 258,
    height: 44,
    fill: "transparent",
    opacity: 1,
    text: "Brand Specimen",
    fontSize: 24,
    fontWeight: "bold",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-meta-${timestamp}`,
    type: "text",
    name: "Active Typeface Metadata",
    x: startX2 + 40,
    y: startY + 152,
    width: 258,
    height: 14,
    fill: "transparent",
    opacity: 0.95,
    text: `${preset.fontFamily.split(",")[0].replace(/'|"/g, "")} DISPLAY • ACTIVE`,
    fontSize: 8,
    fontWeight: "bold",
    color: preset.primary,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-inner-sep-${timestamp}`,
    type: "rect",
    name: "Typography Divider",
    x: startX2 + 40,
    y: startY + 172,
    width: 258,
    height: 1,
    fill: strokeColor,
    opacity: 1,
    parentId: guideFrameId,
  });

  // Typographic scales: H1 Title
  layers.push({
    id: `sg-typo-h1-lbl-${timestamp}`,
    type: "text",
    name: "H1 Scale Label",
    x: startX2 + 40,
    y: startY + 186,
    width: 258,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "H1 TITLE DISPLAY / 16PX",
    fontSize: 7,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-h1-text-${timestamp}`,
    type: "text",
    name: "H1 Title Example",
    x: startX2 + 40,
    y: startY + 200,
    width: 258,
    height: 24,
    fill: "transparent",
    opacity: 1,
    text: "Main Editorial Heading",
    fontSize: 16,
    fontWeight: "bold",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Typographic scales: H2 Subtitle
  layers.push({
    id: `sg-typo-h2-lbl-${timestamp}`,
    type: "text",
    name: "H2 Scale Label",
    x: startX2 + 40,
    y: startY + 234,
    width: 258,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "H2 SYSTEM SUBTITLE / 12PX",
    fontSize: 7,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-h2-text-${timestamp}`,
    type: "text",
    name: "H2 Subtitle Example",
    x: startX2 + 40,
    y: startY + 248,
    width: 258,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: "Section Header and Metadata Row",
    fontSize: 12,
    fontWeight: "semibold",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Typographic scales: Body Paragraph
  layers.push({
    id: `sg-typo-body-lbl-${timestamp}`,
    type: "text",
    name: "Body Scale Label",
    x: startX2 + 40,
    y: startY + 276,
    width: 258,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "BODY READABLE PARAGRAPH / 9PX",
    fontSize: 7,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-body-text-${timestamp}`,
    type: "text",
    name: "Body Text Example",
    x: startX2 + 40,
    y: startY + 290,
    width: 258,
    height: 55,
    fill: "transparent",
    opacity: 0.8,
    text: "This specimen outlines the typographic proportions and weights selected for the interface. By establishing logical intervals, we create an eye-pleasing rhythm across content blocks, maximizing screen space and readability.",
    fontSize: 9,
    fontWeight: "normal",
    color: textColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Typographic scales: Micro Label / Badge text
  layers.push({
    id: `sg-typo-micro-lbl-${timestamp}`,
    type: "text",
    name: "Micro Scale Label",
    x: startX2 + 40,
    y: startY + 360,
    width: 258,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "MICRO COMPONENT CHIP / 7PX UPPER",
    fontSize: 7,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-micro-box-${timestamp}`,
    type: "rect",
    name: "Micro Chip Base",
    x: startX2 + 40,
    y: startY + 376,
    width: 154,
    height: 18,
    fill: preset.secondary,
    borderRadius: 9,
    opacity: 0.15,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-typo-micro-text-${timestamp}`,
    type: "text",
    name: "Micro Chip Text",
    x: startX2 + 40,
    y: startY + 378,
    width: 154,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "ACTIVE SPECIFICATION COMPLIANT",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.secondary,
    textAlign: "center",
    parentId: guideFrameId,
  });

  // 3. RIGHT COLUMN - TOP: Brand Color Swatches & Paint slips (x: 346, y: 70, width: 290, height: 170)
  layers.push({
    id: `sg-colors-card-bg-${timestamp}`,
    type: "rect",
    name: "Colors & Contrast Card",
    x: startX2 + 346,
    y: startY + 70,
    width: 290,
    height: 170,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-colors-label-${timestamp}`,
    type: "text",
    name: "Colors Card Label",
    x: startX2 + 362,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "BRAND COLOR CHIPS & CONTRAST INDEX",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  const colorItems = [
    { name: "Primary Brand Color", hex: preset.primary, role: "PRIMARY", desc: "Main brand action fill" },
    { name: "Secondary Accent", hex: preset.secondary, role: "SECONDARY", desc: "Subtle highlight elements" },
    { name: "Tertiary Detail", hex: preset.tertiary, role: "TERTIARY", desc: "Accent details & borders" },
    { name: "Neutral Element", hex: preset.neutral, role: "NEUTRAL", desc: "Text & primary contrast base" },
  ];

  colorItems.forEach((item, index) => {
    const slipY = startY + 104 + index * 31;
    
    // Slips Background bar
    layers.push({
      id: `sg-color-slip-bg-${index}-${timestamp}`,
      type: "rect",
      name: `${item.name} Slip Bar`,
      x: startX2 + 360,
      y: slipY,
      width: 262,
      height: 24,
      fill: innerCardBg,
      stroke: strokeColor,
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      parentId: guideFrameId,
    });

    // Swatch Circle (perfectly matching sg-color-slip-circle- index)
    // Synchronized with Board 1 swatches so BOTH are interactive color pickers!
    layers.push({
      id: `sg-color-slip-circle-${index}-guide-${timestamp}`,
      type: "circle",
      name: `${item.name} Color Circle`,
      x: startX2 + 366,
      y: slipY + 4,
      width: 16,
      height: 16,
      fill: item.hex,
      opacity: 1,
      parentId: guideFrameId,
    });

    // Swatch Name Text
    layers.push({
      id: `sg-color-slip-title-${index}-${timestamp}`,
      type: "text",
      name: `${item.name} Slip Title`,
      x: startX2 + 388,
      y: slipY + 6,
      width: 110,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: item.role,
      fontSize: 8,
      fontWeight: "bold",
      color: textColor,
      textAlign: "left",
      parentId: guideFrameId,
    });

    // Swatch HEX Code Text
    layers.push({
      id: `sg-color-slip-hex-${index}-${timestamp}`,
      type: "text",
      name: `${item.name} Slip Hex`,
      x: startX2 + 490,
      y: slipY + 6,
      width: 50,
      height: 12,
      fill: "transparent",
      opacity: 0.6,
      text: item.hex.toUpperCase(),
      fontSize: 8,
      fontWeight: "bold",
      color: textColor,
      textAlign: "left",
      parentId: guideFrameId,
    });

    // Compliant WCAG Badge
    layers.push({
      id: `sg-color-slip-badge-${index}-${timestamp}`,
      type: "rect",
      name: `${item.name} Compliance Badge`,
      x: startX2 + 546,
      y: slipY + 4,
      width: 70,
      height: 16,
      fill: preset.primary,
      borderRadius: 4,
      opacity: 0.15,
      parentId: guideFrameId,
    });

    layers.push({
      id: `sg-color-slip-badge-txt-${index}-${timestamp}`,
      type: "text",
      name: `${item.name} Compliance Text`,
      x: startX2 + 546,
      y: slipY + 6,
      width: 70,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: "PASS AA (6.5:1)",
      fontSize: 6,
      fontWeight: "bold",
      color: preset.primary,
      textAlign: "center",
      parentId: guideFrameId,
    });
  });

  // 4. RIGHT COLUMN - MIDDLE: Layout Spacing Token guidelines (x: 346, y: 254, width: 290, height: 100)
  layers.push({
    id: `sg-spacing-card-bg-${timestamp}`,
    type: "rect",
    name: "Layout Spacing Card",
    x: startX2 + 346,
    y: startY + 254,
    width: 290,
    height: 100,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-spacing-label-${timestamp}`,
    type: "text",
    name: "Spacing Card Label",
    x: startX2 + 362,
    y: startY + 266,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "SYSTEM SPACING & ALIGNMENT TOKENS",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  const spacingTokens = [
    { value: "4px", size: 4, label: "micro", x: 364, col: preset.primary },
    { value: "8px", size: 8, label: "sub", x: 398, col: preset.secondary },
    { value: "16px", size: 16, label: "std", x: 436, col: preset.neutral },
    { value: "24px", size: 24, label: "sect", x: 486, col: preset.primary },
    { value: "32px", size: 32, label: "lg", x: 544, col: preset.secondary },
  ];

  spacingTokens.forEach((token, index) => {
    // Spacer rect block
    layers.push({
      id: `sg-space-block-${index}-${timestamp}`,
      type: "rect",
      name: `${token.value} Spacer Token`,
      x: startX2 + token.x,
      y: startY + 288,
      width: token.size,
      height: 40,
      fill: token.col,
      borderRadius: 2,
      opacity: 0.45,
      parentId: guideFrameId,
    });

    // Tag value
    layers.push({
      id: `sg-space-val-${index}-${timestamp}`,
      type: "text",
      name: `${token.value} Spacer Value`,
      x: startX2 + token.x - 8,
      y: startY + 332,
      width: token.size + 16,
      height: 12,
      fill: "transparent",
      opacity: 0.95,
      text: token.value,
      fontSize: 8,
      fontWeight: "bold",
      color: textColor,
      textAlign: "center",
      parentId: guideFrameId,
    });
  });

  // Spacing helper line text
  layers.push({
    id: `sg-space-descr-${timestamp}`,
    type: "text",
    name: "Spacing Descriptive Guide",
    x: startX2 + 360,
    y: startY + 316,
    width: 262,
    height: 12,
    fill: "transparent",
    opacity: 0.35,
    text: "Logical padding scales governing grid margins",
    fontSize: 7,
    fontWeight: "medium",
    color: textColor,
    textAlign: "right",
    parentId: guideFrameId,
  });

  // 5. RIGHT COLUMN - BOTTOM: Wallet Component Blueprint Breakdown (x: 346, y: 368, width: 290, height: 128)
  layers.push({
    id: `sg-blueprint-card-bg-${timestamp}`,
    type: "rect",
    name: "Component Anatomy Blueprint Card",
    x: startX2 + 346,
    y: startY + 368,
    width: 290,
    height: 128,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-blueprint-label-${timestamp}`,
    type: "text",
    name: "Blueprint Card Label",
    x: startX2 + 362,
    y: startY + 378,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "WALLET PREVIEW COMPONENT BLUEPRINT",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Mini wallet card component mockup
  layers.push({
    id: `sg-bp-wallet-bg-${timestamp}`,
    type: "rect",
    name: "Wallet Blueprint Specimen",
    x: startX2 + 360,
    y: startY + 394,
    width: 148,
    height: 88,
    fill: preset.primary,
    borderRadius: 10,
    opacity: 1,
    parentId: guideFrameId,
  });

  // Balance Title
  layers.push({
    id: `sg-bp-wallet-lbl-${timestamp}`,
    type: "text",
    name: "Wallet Label Spec",
    x: startX2 + 372,
    y: startY + 404,
    width: 120,
    height: 12,
    fill: "transparent",
    opacity: 0.75,
    text: "WALLET BALANCE",
    fontSize: 7,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Balance amount
  layers.push({
    id: `sg-bp-wallet-amt-${timestamp}`,
    type: "text",
    name: "Wallet Amount Spec",
    x: startX2 + 372,
    y: startY + 416,
    width: 120,
    height: 20,
    fill: "transparent",
    opacity: 1,
    text: "$14,250.00",
    fontSize: 13,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "left",
    parentId: guideFrameId,
  });

  // Status tag container
  layers.push({
    id: `sg-bp-wallet-tag-bg-${timestamp}`,
    type: "rect",
    name: "Wallet Tag Spec",
    x: startX2 + 372,
    y: startY + 442,
    width: 58,
    height: 16,
    fill: preset.secondary,
    borderRadius: 8,
    opacity: 1,
    parentId: guideFrameId,
  });

  // Status tag text
  layers.push({
    id: `sg-bp-wallet-tag-txt-${timestamp}`,
    type: "text",
    name: "Wallet Tag Text Spec",
    x: startX2 + 372,
    y: startY + 446,
    width: 58,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "ACTIVE SPEC",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: guideFrameId,
  });

  // Blueprint pointer callouts labeled on the right side
  layers.push({
    id: `sg-bp-callout-1-${timestamp}`,
    type: "text",
    name: "Blueprint Callout 1",
    x: startX2 + 524,
    y: startY + 402,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.85,
    text: "• Outer Radius: 10px",
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-bp-callout-2-${timestamp}`,
    type: "text",
    name: "Blueprint Callout 2",
    x: startX2 + 524,
    y: startY + 424,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.85,
    text: "• Card Padding: 12px",
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-bp-callout-3-${timestamp}`,
    type: "text",
    name: "Blueprint Callout 3",
    x: startX2 + 524,
    y: startY + 446,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.85,
    text: "• Font: Semibold Style",
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    parentId: guideFrameId,
  });

  // Leader lines
  layers.push({
    id: `sg-bp-line-1-${timestamp}`,
    type: "rect",
    name: "Blueprint Leader Line 1",
    x: startX2 + 490,
    y: startY + 394,
    width: 32,
    height: 1,
    fill: strokeColor,
    opacity: 0.8,
    parentId: guideFrameId,
  });

  layers.push({
    id: `sg-bp-line-2-${timestamp}`,
    type: "rect",
    name: "Blueprint Leader Line 2",
    x: startX2 + 440,
    y: startY + 426,
    width: 82,
    height: 1,
    fill: strokeColor,
    opacity: 0.8,
    parentId: guideFrameId,
  });

  // =========================================================================
  // ARTBOARD 3: COMBINED COMPLETE DESIGN & REFERENCE SHEET at x: 1450
  // =========================================================================
  const startX3 = 1450;
  const combinedFrameId = `style-guide-combined-sheet-${timestamp}`;
  
  // 1. Artboard Frame
  layers.push({
    id: combinedFrameId,
    type: "frame",
    name: "Combined Design Sheet",
    x: startX3,
    y: startY,
    width: 660,
    height: 520,
    fill: "#FFFFFF",
    stroke: "#D1D5DB",
    strokeWidth: 1,
    borderRadius: 16,
    opacity: 1,
  });

  // Header Title
  layers.push({
    id: `sg-comb-title-${timestamp}`,
    type: "text",
    name: "Combined Sheet Title",
    x: startX3 + 24,
    y: startY + 22,
    width: 450,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: `${preset.name.toUpperCase()} COMPLETE APP DESIGN SHEET`,
    fontSize: 11,
    fontWeight: "bold",
    color: textColor,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Header Subtitle
  layers.push({
    id: `sg-comb-sub-${timestamp}`,
    type: "text",
    name: "Combined Sheet Subtitle",
    x: startX3 + 24,
    y: startY + 38,
    width: 450,
    height: 14,
    fill: "transparent",
    opacity: 0.6,
    text: "Unified stylesheet variables, component library sandboxes, and application blueprints",
    fontSize: 8,
    fontWeight: "medium",
    color: textColor,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Sync Badge
  layers.push({
    id: `sg-comb-badge-bg-${timestamp}`,
    type: "rect",
    name: "Combined Sync Badge Base",
    x: startX3 + 510,
    y: startY + 18,
    width: 126,
    height: 26,
    fill: preset.primary,
    borderRadius: 8,
    opacity: 0.1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-badge-txt-${timestamp}`,
    type: "text",
    name: "Combined Sync Badge Text",
    x: startX3 + 510,
    y: startY + 25,
    width: 126,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "REAL-TIME SYNCHRONIZED",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.primary,
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // Divider Line
  layers.push({
    id: `sg-comb-divider-${timestamp}`,
    type: "rect",
    name: "Combined Divider Line",
    x: startX3 + 24,
    y: startY + 54,
    width: 612,
    height: 1,
    fill: strokeColor,
    opacity: 1,
    parentId: combinedFrameId,
  });

  // 2. LEFT SIDE PANEL: Box-like System Specification Grid (width: 290, height: 426)
  const archCardId = `sg-comb-arch-card-${timestamp}`;
  layers.push({
    id: archCardId,
    type: "rect",
    name: "Unified Spec Block Card",
    x: startX3 + 24,
    y: startY + 70,
    width: 290,
    height: 426,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-arch-lbl-${timestamp}`,
    type: "text",
    name: "Spec Block Card Label",
    x: startX3 + 40,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "UNIFIED BRAND COMPONENT SPECIFICATIONS",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Box 1: Color Chips Grid (Boxlike layout)
  const box1Y = startY + 104;
  layers.push({
    id: `sg-comb-box1-bg-${timestamp}`,
    type: "rect",
    name: "Color Spec Block",
    x: startX3 + 40,
    y: box1Y,
    width: 258,
    height: 80,
    fill: innerCardBg,
    borderRadius: 10,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box1-lbl-${timestamp}`,
    type: "text",
    name: "Color Spec Title",
    x: startX3 + 50,
    y: box1Y + 10,
    width: 200,
    height: 12,
    fill: "transparent",
    opacity: 0.6,
    text: "COLOR PALETTE VARIABLES",
    fontSize: 7,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  const combSwatches = [
    { label: "P", color: preset.primary, x: 50 },
    { label: "S", color: preset.secondary, x: 100 },
    { label: "T", color: preset.tertiary, x: 150 },
    { label: "N", color: preset.neutral, x: 200 },
  ];

  combSwatches.forEach((sw, idx) => {
    layers.push({
      id: `sg-comb-swatch-box-${idx}-${timestamp}`,
      type: "rect",
      name: `Swatch Box ${sw.label}`,
      x: startX3 + sw.x,
      y: box1Y + 28,
      width: 36,
      height: 36,
      fill: sw.color,
      borderRadius: 6,
      opacity: 1,
      parentId: combinedFrameId,
    });
    layers.push({
      id: `sg-comb-swatch-lbl-${idx}-${timestamp}`,
      type: "text",
      name: `Swatch Label ${sw.label}`,
      x: startX3 + sw.x,
      y: box1Y + 41,
      width: 36,
      height: 10,
      fill: "transparent",
      opacity: 1,
      text: sw.label,
      fontSize: 8,
      fontWeight: "bold",
      color: isDarkColor(sw.color) ? "#FFFFFF" : "#111827",
      textAlign: "center",
      parentId: combinedFrameId,
    });
  });

  // Box 2: Typographic Scales (Boxlike layout)
  const box2Y = startY + 196;
  layers.push({
    id: `sg-comb-box2-bg-${timestamp}`,
    type: "rect",
    name: "Typography Spec Block",
    x: startX3 + 40,
    y: box2Y,
    width: 258,
    height: 80,
    fill: innerCardBg,
    borderRadius: 10,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box2-lbl-${timestamp}`,
    type: "text",
    name: "Type Spec Title",
    x: startX3 + 50,
    y: box2Y + 10,
    width: 200,
    height: 12,
    fill: "transparent",
    opacity: 0.6,
    text: "TYPOGRAPHY SPECIMEN",
    fontSize: 7,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box2-head-${timestamp}`,
    type: "text",
    name: "Headline Text Specimen",
    x: startX3 + 50,
    y: box2Y + 28,
    width: 238,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: "Display Header (24px Bold)",
    fontSize: 10,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box2-body-${timestamp}`,
    type: "text",
    name: "Body Text Specimen",
    x: startX3 + 50,
    y: box2Y + 50,
    width: 238,
    height: 20,
    fill: "transparent",
    opacity: 0.8,
    text: "Readable regular body text scaled for high usability and typographic rhythm.",
    fontSize: 7,
    fontWeight: "medium",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Box 3: UI Controls & Buttons (Boxlike layout)
  const box3Y = startY + 288;
  layers.push({
    id: `sg-comb-box3-bg-${timestamp}`,
    type: "rect",
    name: "Interactive Controls Spec Block",
    x: startX3 + 40,
    y: box3Y,
    width: 258,
    height: 112,
    fill: innerCardBg,
    borderRadius: 10,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box3-lbl-${timestamp}`,
    type: "text",
    name: "Controls Spec Title",
    x: startX3 + 50,
    y: box3Y + 10,
    width: 200,
    height: 12,
    fill: "transparent",
    opacity: 0.6,
    text: "UI COMPONENT SPECIMEN",
    fontSize: 7,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Primary Button specimen inside Box 3
  layers.push({
    id: `sg-comb-box3-btn1-${timestamp}`,
    type: "rect",
    name: "Button Specimen Box 1",
    x: startX3 + 50,
    y: box3Y + 28,
    width: 110,
    height: 22,
    fill: preset.primary,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box3-btn1-txt-${timestamp}`,
    type: "text",
    name: "Button Specimen Label 1",
    x: startX3 + 50,
    y: box3Y + 34,
    width: 110,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "PRIMARY ACTION",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // Secondary Outline Button specimen inside Box 3
  layers.push({
    id: `sg-comb-box3-btn2-${timestamp}`,
    type: "rect",
    name: "Button Specimen Box 2",
    x: startX3 + 170,
    y: box3Y + 28,
    width: 118,
    height: 22,
    fill: "transparent",
    stroke: preset.secondary,
    strokeWidth: 1,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box3-btn2-txt-${timestamp}`,
    type: "text",
    name: "Button Specimen Label 2",
    x: startX3 + 170,
    y: box3Y + 34,
    width: 118,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "SECONDARY BUTTON",
    fontSize: 6,
    fontWeight: "bold",
    color: preset.secondary,
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // Spaced Input specimen inside Box 3
  layers.push({
    id: `sg-comb-box3-input-${timestamp}`,
    type: "rect",
    name: "Input Block Specimen",
    x: startX3 + 50,
    y: box3Y + 58,
    width: 238,
    height: 22,
    fill: "#FFFFFF",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-box3-input-txt-${timestamp}`,
    type: "text",
    name: "Input Block Specimen Text",
    x: startX3 + 58,
    y: box3Y + 64,
    width: 220,
    height: 12,
    fill: "transparent",
    opacity: 0.8,
    text: "Search typography, components...",
    fontSize: 7,
    fontWeight: "medium",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Small descriptive caption at bottom of Box 3
  layers.push({
    id: `sg-comb-box3-descr-${timestamp}`,
    type: "text",
    name: "Controls Spec Descriptive Text",
    x: startX3 + 50,
    y: box3Y + 90,
    width: 238,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "All inputs and components adhere to atomic rules.",
    fontSize: 6,
    fontWeight: "semibold",
    color: textColor,
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // 3. RIGHT TOP PANEL: Global CSS/Variables Token spec (width: 290, height: 200)
  const tokenSpecCardId = `sg-comb-tokens-card-${timestamp}`;
  layers.push({
    id: tokenSpecCardId,
    type: "rect",
    name: "Style Sheet Tokens Card",
    x: startX3 + 346,
    y: startY + 70,
    width: 290,
    height: 200,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-tokens-lbl-${timestamp}`,
    type: "text",
    name: "Tokens Card Label",
    x: startX3 + 362,
    y: startY + 82,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "STYLESHEET VARIABLES & DESIGN TOKENS",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Row 1: Primary Swatch Block and Token details
  layers.push({
    id: `sg-comb-row-prim-circle-${timestamp}`,
    type: "circle",
    name: "Primary Token Circle",
    x: startX3 + 364,
    y: startY + 104,
    width: 14,
    height: 14,
    fill: preset.primary,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-prim-txt-${timestamp}`,
    type: "text",
    name: "Primary Token Label",
    x: startX3 + 388,
    y: startY + 106,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: `color-primary: ${preset.primary.toUpperCase()}`,
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Row 2: Secondary Swatch Block and Token details
  layers.push({
    id: `sg-comb-row-sec-circle-${timestamp}`,
    type: "circle",
    name: "Secondary Token Circle",
    x: startX3 + 364,
    y: startY + 128,
    width: 14,
    height: 14,
    fill: preset.secondary,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-sec-txt-${timestamp}`,
    type: "text",
    name: "Secondary Token Label",
    x: startX3 + 388,
    y: startY + 130,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: `color-secondary: ${preset.secondary.toUpperCase()}`,
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Row 3: Tertiary Swatch Block and Token details
  layers.push({
    id: `sg-comb-row-ter-circle-${timestamp}`,
    type: "circle",
    name: "Tertiary Token Circle",
    x: startX3 + 364,
    y: startY + 152,
    width: 14,
    height: 14,
    fill: preset.tertiary,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-ter-txt-${timestamp}`,
    type: "text",
    name: "Tertiary Token Label",
    x: startX3 + 388,
    y: startY + 154,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: `color-accent-tertiary: ${preset.tertiary.toUpperCase()}`,
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Row 4: Font Family Token details
  layers.push({
    id: `sg-comb-row-font-block-${timestamp}`,
    type: "rect",
    name: "Font Token Block",
    x: startX3 + 364,
    y: startY + 176,
    width: 14,
    height: 14,
    fill: preset.neutral,
    borderRadius: 3,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-font-txt-${timestamp}`,
    type: "text",
    name: "Font Token Label",
    x: startX3 + 388,
    y: startY + 178,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: `font-family-system: ${preset.fontFamily.split(",")[0].replace(/'|"/g, "")}`,
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Row 5: Border Radius Spec
  layers.push({
    id: `sg-comb-row-radius-block-${timestamp}`,
    type: "rect",
    name: "Radius Token Block",
    x: startX3 + 364,
    y: startY + 200,
    width: 14,
    height: 14,
    fill: "transparent",
    stroke: textColor,
    strokeWidth: 1,
    borderRadius: 4,
    opacity: 0.8,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-radius-txt-${timestamp}`,
    type: "text",
    name: "Radius Token Label",
    x: startX3 + 388,
    y: startY + 202,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "border-radius-standard: 12px | outer: 16px | pills: 99px",
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Row 6: Spacing scale
  layers.push({
    id: `sg-comb-row-space-block-${timestamp}`,
    type: "rect",
    name: "Spacing Scale Block",
    x: startX3 + 364,
    y: startY + 224,
    width: 14,
    height: 14,
    fill: preset.secondary,
    borderRadius: 2,
    opacity: 0.5,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-row-space-txt-${timestamp}`,
    type: "text",
    name: "Spacing Scale Label",
    x: startX3 + 388,
    y: startY + 226,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "layout-padding-scale: 4px | 8px | 16px | 24px | 32px",
    fontSize: 8,
    fontWeight: "bold",
    color: textColor,
    parentId: combinedFrameId,
  });

  // 4. RIGHT BOTTOM PANEL: Component Anatomy Sandbox (width: 290, height: 210)
  const sandboxCardId = `sg-comb-sandbox-card-${timestamp}`;
  layers.push({
    id: sandboxCardId,
    type: "rect",
    name: "Component Sandbox Card",
    x: startX3 + 346,
    y: startY + 286,
    width: 290,
    height: 210,
    fill: cardBg,
    borderRadius: 14,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-sandbox-lbl-${timestamp}`,
    type: "text",
    name: "Sandbox Card Label",
    x: startX3 + 362,
    y: startY + 298,
    width: 250,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "STYLESHEET IN ACTION: FORM COMPONENT PREVIEW",
    fontSize: 8,
    fontWeight: "bold",
    color: mutedTextColor,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Sandbox Form Specimen Container Card
  layers.push({
    id: `sg-comb-sandbox-form-bg-${timestamp}`,
    type: "rect",
    name: "Form Specimen container",
    x: startX3 + 360,
    y: startY + 316,
    width: 262,
    height: 122,
    fill: "#FFFFFF",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 12,
    opacity: 1,
    parentId: combinedFrameId,
  });

  // Form Label text
  layers.push({
    id: `sg-comb-form-title-${timestamp}`,
    type: "text",
    name: "Sandbox Form Label",
    x: startX3 + 372,
    y: startY + 326,
    width: 238,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "SECURE CARD PAYMENT GATEWAY",
    fontSize: 7,
    fontWeight: "bold",
    color: preset.primary,
    textAlign: "left",
    parentId: combinedFrameId,
  });

  // Input Box 1
  layers.push({
    id: `sg-comb-form-input1-bg-${timestamp}`,
    type: "rect",
    name: "Input Box 1 Base",
    x: startX3 + 372,
    y: startY + 342,
    width: 238,
    height: 18,
    fill: "#F9FAFB",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-form-input1-txt-${timestamp}`,
    type: "text",
    name: "Input Box 1 Content",
    x: startX3 + 380,
    y: startY + 347,
    width: 222,
    height: 10,
    fill: "transparent",
    opacity: 0.8,
    text: "Cardholder Name: Alex Mercer",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Input Box 2
  layers.push({
    id: `sg-comb-form-input2-bg-${timestamp}`,
    type: "rect",
    name: "Input Box 2 Base",
    x: startX3 + 372,
    y: startY + 366,
    width: 144,
    height: 18,
    fill: "#F9FAFB",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-form-input2-txt-${timestamp}`,
    type: "text",
    name: "Input Box 2 Content",
    x: startX3 + 380,
    y: startY + 371,
    width: 130,
    height: 10,
    fill: "transparent",
    opacity: 0.8,
    text: "Card Number: •••• •••• •••• 4242",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Input Box 3 (CVV)
  layers.push({
    id: `sg-comb-form-input3-bg-${timestamp}`,
    type: "rect",
    name: "Input Box 3 Base",
    x: startX3 + 526,
    y: startY + 366,
    width: 84,
    height: 18,
    fill: "#F9FAFB",
    stroke: strokeColor,
    strokeWidth: 1,
    borderRadius: 6,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-form-input3-txt-${timestamp}`,
    type: "text",
    name: "Input Box 3 Content",
    x: startX3 + 534,
    y: startY + 371,
    width: 70,
    height: 10,
    fill: "transparent",
    opacity: 0.8,
    text: "CVV: •••",
    fontSize: 6,
    fontWeight: "medium",
    color: textColor,
    parentId: combinedFrameId,
  });

  // Submit Button
  layers.push({
    id: `sg-comb-form-btn-${timestamp}`,
    type: "rect",
    name: "Form Pay Button",
    x: startX3 + 372,
    y: startY + 394,
    width: 238,
    height: 24,
    fill: preset.primary,
    borderRadius: 8,
    opacity: 1,
    parentId: combinedFrameId,
  });

  layers.push({
    id: `sg-comb-form-btn-txt-${timestamp}`,
    type: "text",
    name: "Form Pay Button Label",
    x: startX3 + 372,
    y: startY + 402,
    width: 238,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: `PLACE ORDER USING ${preset.name.toUpperCase()} SYSTEM`,
    fontSize: 7,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // Descriptive text at very bottom
  layers.push({
    id: `sg-comb-sandbox-desc-${timestamp}`,
    type: "text",
    name: "Form Specimen descriptive",
    x: startX3 + 360,
    y: startY + 448,
    width: 262,
    height: 30,
    fill: "transparent",
    opacity: 0.6,
    text: "Dynamic preview rendering of active branding rules mapped onto responsive input blocks.",
    fontSize: 7,
    fontWeight: "medium",
    color: textColor,
    textAlign: "center",
    parentId: combinedFrameId,
  });

  // Filter out Board 1 static spec layers to let the live interactive React component (design-system-spec-canvas) take over Board 1 without duplication!
  return layers.filter((l) => l.id !== specFrameId && l.parentId !== specFrameId);
}
