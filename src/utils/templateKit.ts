import { VectorLayer } from "../types";

let _id = 0;
export const uid = (p: string) => `${p}-${++_id}`;

export function F(name: string, x: number, y: number, w: number, h: number): VectorLayer {
  return { id: uid("f"), type: "frame", name, x, y, width: w, height: h, fill: "#FFFFFF", stroke: "#E2E8F0", strokeWidth: 1, borderRadius: 24, opacity: 1 };
}

export function R(name: string, x: number, y: number, w: number, h: number, fill: string, pid: string, br = 12): VectorLayer {
  return { id: uid("r"), type: "rect", name, x, y, width: w, height: h, fill, opacity: 1, borderRadius: br, parentId: pid };
}

export function RI(name: string, x: number, y: number, w: number, h: number, url: string, pid: string, br = 12): VectorLayer {
  return { id: uid("r"), type: "rect", name, x, y, width: w, height: h, fill: "#E2E8F0", imageUrl: url, opacity: 1, borderRadius: br, parentId: pid };
}

export function C(name: string, x: number, y: number, s: number, fill: string, pid: string): VectorLayer {
  return { id: uid("c"), type: "circle", name, x, y, width: s, height: s, fill, opacity: 1, parentId: pid };
}

export function CI(name: string, x: number, y: number, s: number, url: string, pid: string): VectorLayer {
  return { id: uid("c"), type: "circle", name, x, y, width: s, height: s, fill: "#E2E8F0", imageUrl: url, opacity: 1, parentId: pid };
}

type FontWeight = "normal" | "medium" | "semibold" | "bold";
type TextAlign = "left" | "center" | "right";
const ALIGNS: TextAlign[] = ["left", "center", "right"];

export function T(
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  fs: number,
  color: string,
  pid: string,
  fwOrAlign: FontWeight | TextAlign = "normal",
  align: TextAlign = "left"
): VectorLayer {
  const fw: FontWeight = (ALIGNS as string[]).includes(fwOrAlign) ? "normal" : (fwOrAlign as FontWeight);
  const al: TextAlign = (ALIGNS as string[]).includes(fwOrAlign) ? (fwOrAlign as TextAlign) : align;
  return { id: uid("t"), type: "text", name, x, y, width: w, height: h, fill: "transparent", text, fontSize: fs, fontWeight: fw, color, opacity: 1, parentId: pid, textAlign: al };
}

// Realistic mobile status bar (time + signal + battery). `light` = drawn over a colored header.
export function SB(pid: string, x: number, y: number, w: number, light: boolean): VectorLayer[] {
  const c = light ? "#FFFFFF" : "#0F172A";
  return [
    { id: uid("t"), type: "text", name: "Status Time", x: x + 16, y: y + 7, width: 60, height: 16, fill: "transparent", text: "9:41", fontSize: 12, fontWeight: "semibold", color: c, opacity: 1, parentId: pid },
    { id: uid("r"), type: "rect", name: "Status Signal", x: x + w - 66, y: y + 9, width: 15, height: 10, fill: c, opacity: 0.85, borderRadius: 2, parentId: pid },
    { id: uid("c"), type: "circle", name: "Status Wifi", x: x + w - 46, y: y + 6, width: 16, height: 16, fill: c, opacity: 0.7, parentId: pid },
    { id: uid("r"), type: "rect", name: "Battery Body", x: x + w - 26, y: y + 6, width: 18, height: 12, fill: "transparent", stroke: c, strokeWidth: 1, opacity: 1, borderRadius: 3, parentId: pid },
    { id: uid("r"), type: "rect", name: "Battery Fill", x: x + w - 23, y: y + 8, width: 12, height: 8, fill: c, opacity: 0.9, borderRadius: 2, parentId: pid },
  ];
}

// Bottom tab navigation bar
export function NAV(pid: string, x: number, y: number, w: number, accent: string, active: number, labels: string[]): VectorLayer[] {
  const n = labels.length;
  const gap = w / n;
  const out: VectorLayer[] = [
    { id: uid("r"), type: "rect", name: "Bottom Nav Bar", x, y, width: w, height: 74, fill: "#FFFFFF", stroke: "#E5E7EB", strokeWidth: 1, opacity: 1, borderRadius: 0, parentId: pid },
  ];
  for (let i = 0; i < n; i++) {
    const cx = x + gap * i + gap / 2;
    const isActive = i === active;
    if (isActive) {
      out.push({ id: uid("r"), type: "rect", name: "Nav Active Pill", x: cx - 27, y: y + 10, width: 54, height: 32, fill: accent, opacity: 0.14, borderRadius: 16, parentId: pid });
    }
    out.push({ id: uid("c"), type: "circle", name: "Nav Icon", x: cx - 13, y: y + 17, width: 26, height: 26, fill: isActive ? accent : "#CBD5E1", opacity: 1, parentId: pid });
    out.push({ id: uid("t"), type: "text", name: "Nav Label", x: cx - 34, y: y + 49, width: 68, height: 14, fill: "transparent", text: labels[i], fontSize: 9, fontWeight: isActive ? "semibold" : "medium", color: isActive ? accent : "#94A3B8", opacity: 1, parentId: pid, textAlign: "center" });
  }
  return out;
}

// ---- Tonal shade generator (light -> base -> dark) ----
export function shadesOf(hex: string): string[] {
  let clean = hex.trim();
  if (clean.startsWith("#")) clean = clean.slice(1);
  if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return ["#F5F3FF", "#EDE9FE", "#C4B5FD", "#8B5CF6", "#6D28D9", "#4C1D95", "#2E1065"];
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  const mix = (t: number, target: number[]) => `#${toHex(r + (target[0] - r) * t)}${toHex(g + (target[1] - g) * t)}${toHex(b + (target[2] - b) * t)}`;
  return [
    mix(0.9, [255, 255, 255]),
    mix(0.7, [255, 255, 255]),
    mix(0.45, [255, 255, 255]),
    hex,
    mix(0.32, [0, 0, 0]),
    mix(0.55, [0, 0, 0]),
    mix(0.75, [0, 0, 0]),
  ];
}

// Luminance helper: returns true when a color is dark (white text works best)
function isDarkHex(hex: string): boolean {
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return false;
  return (r * 299 + g * 587 + b * 114) / 1000 < 150;
}

// Generates a COMPLETE 3-board design kit for a template:
//   Board 1 · Design System  (foundations & tokens)
//   Board 2 · Style Guide    (components & usage)
//   Board 3 · Design Sheet   (patterns, specimen, do/don't)
// Each board is 380px wide and H tall, laid out side by side from x.
export function buildStyleGuide(
  name: string,
  accent: string,
  x: number,
  y: number,
  H: number
): VectorLayer[] {
  const A = accent;
  const W = 380;
  const GAP = 30;
  const out: VectorLayer[] = [];

  const shades = shadesOf(A);
  const lightOnDark = isDarkHex(shades[3] || A);
  const brandLabels = ["100", "200", "300", "500", "700", "900"];
  const neutral = ["#F8FAFC", "#E2E8F0", "#94A3B8", "#475569", "#0F172A"];

  // =====================================================================
  // BOARD 1 · DESIGN SYSTEM (foundations & tokens)
  // =====================================================================
  {
    const bx = x;
    const f = F(`${name} · Design System`, bx, y, W, H);
    out.push(f, R("BG", bx, y, W, H, "#F8FAFC", f.id, 0), R("Head", bx, y, W, 88, A, f.id, 0), ...SB(f.id, bx, y + 6, W, true));
    out.push(T("Title", bx + 20, y + 28, 320, 26, "Design System", 19, "#FFFFFF", f.id, "bold"));
    out.push(T("Sub", bx + 20, y + 56, 320, 16, `${name} · Tokens & Rules`, 12, "#EDE9FE", f.id, "medium"));

    out.push(T("BrandT", bx + 20, y + 104, 220, 18, "Color · Brand", 13, "#111827", f.id, "semibold"));
    shades.slice(0, 6).forEach((s, i) => {
      out.push(R(`Sw${i}`, bx + 20 + i * 56, y + 126, 50, 50, s, f.id, 8));
      out.push(T(`SwL${i}`, bx + 20 + i * 56, y + 145, 50, 12, brandLabels[i], 7, isDarkHex(s) ? "#FFFFFF" : "#6D28D9", f.id, "semibold", "center"));
    });
    out.push(T("BrandHex", bx + 20, y + 180, 340, 16, `${A.toUpperCase()} · Primary Accent`, 11, "#64748B", f.id, "medium"));

    out.push(T("SemT", bx + 20, y + 204, 220, 18, "Color · Semantic", 13, "#111827", f.id, "semibold"));
    out.push(R("Succ", bx + 20, y + 226, 100, 48, "#10B981", f.id, 8));
    out.push(R("Warn", bx + 132, y + 226, 100, 48, "#F59E0B", f.id, 8));
    out.push(R("Dang", bx + 244, y + 226, 100, 48, "#EF4444", f.id, 8));
    out.push(T("SuccL", bx + 20, y + 242, 100, 14, "Success", 10, "#FFFFFF", f.id, "semibold", "center"));
    out.push(T("WarnL", bx + 132, y + 242, 100, 14, "Warning", 10, "#FFFFFF", f.id, "semibold", "center"));
    out.push(T("DangL", bx + 244, y + 242, 100, 14, "Danger", 10, "#FFFFFF", f.id, "semibold", "center"));

    out.push(T("NeutT", bx + 20, y + 290, 220, 18, "Color · Neutral", 13, "#111827", f.id, "semibold"));
    neutral.forEach((s, i) => {
      out.push(R(`N${i}`, bx + 20 + i * 52, y + 312, 46, 44, s, f.id, 8));
    });
    out.push(T("NeutL", bx + 20, y + 360, 340, 14, "50 · 200 · 400 · 600 · 900", 9, "#64748B", f.id, "medium"));

    out.push(T("TypoT", bx + 20, y + 384, 220, 18, "Typography", 13, "#111827", f.id, "semibold"));
    out.push(T("H1", bx + 20, y + 408, 260, 24, "Heading 1 · Display", 22, "#111827", f.id, "bold"));
    out.push(T("H1L", bx + 260, y + 414, 100, 16, "22 / Bold", 10, "#94A3B8", f.id, "medium", "right"));
    out.push(T("H2", bx + 20, y + 438, 260, 22, "Heading 2 · Section", 18, "#111827", f.id, "semibold"));
    out.push(T("H2L", bx + 260, y + 443, 100, 16, "18 / Semi", 10, "#94A3B8", f.id, "medium", "right"));
    out.push(T("H3", bx + 20, y + 466, 260, 20, "Heading 3 · Subsection", 15, "#111827", f.id, "semibold"));
    out.push(T("H3L", bx + 260, y + 470, 100, 16, "15 / Semi", 10, "#94A3B8", f.id, "medium", "right"));
    out.push(T("Body", bx + 20, y + 492, 260, 18, "Body text specimen", 12, "#334155", f.id, "normal"));
    out.push(T("BodyL", bx + 260, y + 495, 100, 16, "12 / Reg", 10, "#94A3B8", f.id, "medium", "right"));
    out.push(T("Cap", bx + 20, y + 516, 260, 16, "Caption & labels", 11, "#64748B", f.id, "medium"));
    out.push(T("CapL", bx + 260, y + 518, 100, 16, "11 / Med", 10, "#94A3B8", f.id, "medium", "right"));

    out.push(T("SpaceT", bx + 20, y + 544, 220, 18, "Spacing & Radius", 13, "#111827", f.id, "semibold"));
    const sp = [4, 8, 12, 16, 24, 32];
    let sx = bx + 20;
    sp.forEach((s, i) => {
      out.push(R(`Sp${i}`, sx, y + 568, s, 26, A, f.id, 2));
      sx += s + 6;
    });
    out.push(T("SpL", bx + 20, y + 600, 340, 16, "4 · 8 · 12 · 16 · 24 · 32", 11, "#64748B", f.id, "medium"));
    out.push(R("Rad1", bx + 20, y + 620, 38, 38, "#EDE9FE", f.id, 8));
    out.push(R("Rad2", bx + 68, y + 620, 38, 38, "#EDE9FE", f.id, 16));
    out.push(R("Rad3", bx + 116, y + 620, 38, 38, "#EDE9FE", f.id, 24));
    out.push(T("RadL", bx + 164, y + 632, 180, 16, "8 · 16 · 24 · Pill", 11, "#64748B", f.id, "medium"));

    out.push(T("IconT", bx + 20, y + 668, 220, 18, "Iconography", 13, "#111827", f.id, "semibold"));
    for (let i = 0; i < 6; i++) {
      out.push(C(`Ic${i}`, bx + 22 + i * 46, y + 692, 36, i % 2 === 0 ? A : "#EDE9FE", f.id));
    }

    out.push(R("Foot", bx, y + H - 70, W, 70, "#1E1B4B", f.id, 0));
    out.push(T("FootT", bx + 20, y + H - 50, 340, 18, `${name} · Design System v1.0`, 13, "#FFFFFF", f.id, "bold"));
    out.push(T("FootS", bx + 20, y + H - 28, 340, 16, "Tokens · Typography · Components", 11, "#C4B5FD", f.id, "medium"));
  }

  // =====================================================================
  // BOARD 2 · STYLE GUIDE (components & usage)
  // =====================================================================
  {
    const bx = x + W + GAP;
    const f = F(`${name} · Style Guide`, bx, y, W, H);
    out.push(f, R("BG", bx, y, W, H, "#F8FAFC", f.id, 0), R("Head", bx, y, W, 88, A, f.id, 0), ...SB(f.id, bx, y + 6, W, true));
    out.push(T("Title", bx + 20, y + 28, 320, 26, "Style Guide", 19, "#FFFFFF", f.id, "bold"));
    out.push(T("Sub", bx + 20, y + 56, 320, 16, `${name} · Components & Usage`, 12, "#EDE9FE", f.id, "medium"));

    out.push(T("BtnT", bx + 20, y + 104, 220, 18, "Buttons", 13, "#111827", f.id, "semibold"));
    out.push(R("BtnP", bx + 20, y + 126, 340, 44, A, f.id, 12));
    out.push(T("BtnPT", bx + 20, y + 138, 340, 20, "Primary", 14, lightOnDark ? "#111827" : "#FFFFFF", f.id, "semibold", "center"));
    out.push(R("BtnS", bx + 20, y + 180, 165, 44, "#EDE9FE", f.id, 12));
    out.push(T("BtnST", bx + 20, y + 192, 165, 20, "Secondary", 13, A, f.id, "semibold", "center"));
    out.push(R("BtnO", bx + 195, y + 180, 165, 44, "#FFFFFF", f.id, 12));
    out.push(R("BtnOB", bx + 195, y + 180, 165, 44, "transparent", f.id, 12));
    out.push(T("BtnOT", bx + 195, y + 192, 165, 20, "Outlined", 13, A, f.id, "semibold", "center"));
    out.push(R("BtnD", bx + 20, y + 234, 340, 44, "#FEE2E2", f.id, 12));
    out.push(T("BtnDT", bx + 20, y + 246, 340, 20, "Danger", 14, "#DC2626", f.id, "semibold", "center"));

    out.push(T("InpT", bx + 20, y + 296, 220, 18, "Inputs", 13, "#111827", f.id, "semibold"));
    out.push(R("Inp", bx + 20, y + 318, 340, 46, "#FFFFFF", f.id, 12));
    out.push(R("InpB", bx + 20, y + 318, 340, 46, "transparent", f.id, 12));
    out.push(T("InpPh", bx + 40, y + 333, 280, 18, "Email address", 13, "#94A3B8", f.id, "medium"));
    out.push(R("InpF", bx + 20, y + 374, 340, 46, "#FFFFFF", f.id, 12));
    out.push(R("InpFB", bx + 20, y + 374, 340, 46, "transparent", f.id, 12));
    out.push(T("InpFp", bx + 40, y + 389, 280, 18, "Password", 13, "#94A3B8", f.id, "medium"));
    out.push(R("InpErr", bx + 20, y + 430, 340, 46, "#FFFFFF", f.id, 12));
    out.push(R("InpErrB", bx + 20, y + 430, 340, 46, "transparent", f.id, 12));
    out.push(T("InpErrT", bx + 40, y + 445, 280, 18, "Invalid code", 13, "#DC2626", f.id, "medium"));

    out.push(T("ChipT", bx + 20, y + 492, 220, 18, "Badges & Chips", 13, "#111827", f.id, "semibold"));
    out.push(R("Chip1", bx + 20, y + 514, 92, 28, A, f.id, 14));
    out.push(T("Chip1T", bx + 20, y + 521, 92, 16, "Default", 11, "#FFFFFF", f.id, "semibold", "center"));
    out.push(R("Chip2", bx + 120, y + 514, 100, 28, "#D1FAE5", f.id, 14));
    out.push(T("Chip2T", bx + 120, y + 521, 100, 16, "Success", 11, "#065F46", f.id, "semibold", "center"));
    out.push(R("Chip3", bx + 228, y + 514, 104, 28, "#FEF3C7", f.id, 14));
    out.push(T("Chip3T", bx + 228, y + 521, 104, 16, "Warning", 11, "#92400E", f.id, "semibold", "center"));

    out.push(T("CardT", bx + 20, y + 562, 220, 18, "Card", 13, "#111827", f.id, "semibold"));
    out.push(R("Card", bx + 20, y + 584, 340, 92, "#FFFFFF", f.id, 16));
    out.push(R("CardI", bx + 36, y + 604, 52, 52, "#EDE9FE", f.id, 12));
    out.push(T("CardH", bx + 100, y + 604, 240, 18, "Card Title", 15, "#111827", f.id, "semibold"));
    out.push(T("CardB", bx + 100, y + 628, 244, 30, "Supporting copy that explains the card content.", 12, "#64748B", f.id, "normal"));
    out.push(R("CardBtn", bx + 100, y + 648, 88, 22, A, f.id, 8));
    out.push(T("CardBtnT", bx + 100, y + 653, 88, 14, "Action", 10, "#FFFFFF", f.id, "semibold", "center"));

    out.push(T("TogT", bx + 20, y + 700, 220, 18, "Toggle & Progress", 13, "#111827", f.id, "semibold"));
    out.push(R("TogOff", bx + 20, y + 724, 52, 26, "#E2E8F0", f.id, 13));
    out.push(R("TogOn", bx + 82, y + 724, 52, 26, A, f.id, 13));
    out.push(R("TogKnob", bx + 112, y + 728, 18, 18, "#FFFFFF", f.id, 9));
    out.push(R("ProgBg", bx + 170, y + 734, 190, 10, "#EDE9FE", f.id, 5));
    out.push(R("ProgF", bx + 170, y + 734, 130, 10, A, f.id, 5));
    out.push(T("ProgL", bx + 170, y + 748, 190, 16, "68% complete", 11, "#64748B", f.id, "medium"));

    out.push(T("AvT", bx + 20, y + 784, 220, 18, "Avatars", 13, "#111827", f.id, "semibold"));
    out.push(CI("Av1", bx + 20, y + 806, 36, IM.avatarWoman, f.id));
    out.push(CI("Av2", bx + 52, y + 806, 36, IM.avatarMan, f.id));
    out.push(CI("Av3", bx + 84, y + 806, 36, IM.avatarWoman2, f.id));
    out.push(CI("Av4", bx + 116, y + 806, 36, IM.avatarMan2, f.id));
    out.push(C("AvMore", bx + 148, y + 806, 36, "#EDE9FE", f.id));
    out.push(T("AvMoreT", bx + 148, y + 817, 36, 14, "+9", 12, A, f.id, "semibold", "center"));
    out.push(R("Inp2", bx + 20, y + 842, 340, 48, "#FFFFFF", f.id, 12));
    out.push(R("Inp2B", bx + 20, y + 842, 340, 48, "transparent", f.id, 12));
    out.push(T("Inp2Ph", bx + 40, y + 857, 280, 18, "Search anything…", 13, "#94A3B8", f.id, "medium"));

    out.push(R("Foot", bx, y + H - 70, W, 70, "#1E1B4B", f.id, 0));
    out.push(T("FootT", bx + 20, y + H - 50, 340, 18, `${name} · Style Guide`, 13, "#FFFFFF", f.id, "bold"));
    out.push(T("FootS", bx + 20, y + H - 28, 340, 16, "Buttons · Inputs · Cards · Chips", 11, "#C4B5FD", f.id, "medium"));
  }

  // =====================================================================
  // BOARD 3 · DESIGN SHEET (patterns, specimen & do/don't)
  // =====================================================================
  {
    const bx = x + (W + GAP) * 2;
    const f = F(`${name} · Design Sheet`, bx, y, W, H);
    out.push(f, R("BG", bx, y, W, H, "#F8FAFC", f.id, 0), R("Head", bx, y, W, 88, A, f.id, 0), ...SB(f.id, bx, y + 6, W, true));
    out.push(T("Title", bx + 20, y + 28, 320, 26, "Design Sheet", 19, "#FFFFFF", f.id, "bold"));
    out.push(T("Sub", bx + 20, y + 56, 320, 16, `${name} · Specimen & Patterns`, 12, "#EDE9FE", f.id, "medium"));

    out.push(T("SpecT", bx + 20, y + 104, 300, 18, "Specimen Screen", 13, "#111827", f.id, "semibold"));
    out.push(R("Spec", bx + 20, y + 126, 340, 250, "#FFFFFF", f.id, 18));
    out.push(R("SpecH", bx + 20, y + 126, 340, 48, A, f.id, 0));
    out.push(T("SpecHT", bx + 40, y + 140, 280, 20, name, 16, "#FFFFFF", f.id, "bold"));
    out.push(CI("SpecAv", bx + 40, y + 190, 48, IM.avatarWoman, f.id));
    out.push(T("SpecNm", bx + 98, y + 192, 220, 18, "Maya Lopez", 15, "#111827", f.id, "semibold"));
    out.push(T("SpecR", bx + 98, y + 214, 220, 14, "Premium member", 12, A, f.id, "semibold"));
    out.push(R("SpecRow", bx + 20, y + 256, 340, 38, "#F8FAFC", f.id, 0));
    out.push(T("SpecRowT", bx + 40, y + 266, 280, 16, "Account settings", 13, "#334155", f.id, "medium"));
    out.push(R("SpecRow2", bx + 20, y + 298, 340, 38, "#F8FAFC", f.id, 0));
    out.push(T("SpecRow2T", bx + 40, y + 308, 280, 16, "Notifications", 13, "#334155", f.id, "medium"));
    out.push(R("SpecRow3", bx + 20, y + 340, 340, 38, "#F8FAFC", f.id, 0));
    out.push(T("SpecRow3T", bx + 40, y + 350, 280, 16, "Privacy & Security", 13, "#334155", f.id, "medium"));

    out.push(T("DoT", bx + 20, y + 392, 160, 18, "Do", 14, "#059669", f.id, "bold"));
    out.push(T("DontT", bx + 200, y + 392, 160, 18, "Don't", 14, "#DC2626", f.id, "bold"));
    out.push(R("DoC", bx + 20, y + 414, 170, 150, "#ECFDF5", f.id, 14));
    out.push(T("Do1", bx + 34, y + 432, 150, 16, "✓ Use 8pt grid", 12, "#065F46", f.id, "medium"));
    out.push(T("Do2", bx + 34, y + 456, 150, 16, "✓ 44px tap targets", 12, "#065F46", f.id, "medium"));
    out.push(T("Do3", bx + 34, y + 480, 150, 16, "✓ Consistent radius", 12, "#065F46", f.id, "medium"));
    out.push(T("Do4", bx + 34, y + 504, 150, 16, "✓ Clear hierarchy", 12, "#065F46", f.id, "medium"));
    out.push(T("Do5", bx + 34, y + 528, 150, 16, "✓ Accessible contrast", 12, "#065F46", f.id, "medium"));
    out.push(R("DontC", bx + 200, y + 414, 160, 150, "#FEF2F2", f.id, 14));
    out.push(T("Dont1", bx + 214, y + 432, 140, 16, "✕ Cluttered layouts", 12, "#991B1B", f.id, "medium"));
    out.push(T("Dont2", bx + 214, y + 456, 140, 16, "✕ Low contrast text", 12, "#991B1B", f.id, "medium"));
    out.push(T("Dont3", bx + 214, y + 480, 140, 16, "✕ Tiny tap areas", 12, "#991B1B", f.id, "medium"));
    out.push(T("Dont4", bx + 214, y + 504, 140, 16, "✕ Mixed radii", 12, "#991B1B", f.id, "medium"));
    out.push(T("Dont5", bx + 214, y + 528, 140, 16, "✕ Missing states", 12, "#991B1B", f.id, "medium"));

    out.push(T("ColorT", bx + 20, y + 586, 300, 18, "Color Usage", 13, "#111827", f.id, "semibold"));
    out.push(R("Use1", bx + 20, y + 610, 340, 30, A, f.id, 8));
    out.push(T("Use1T", bx + 34, y + 617, 300, 16, "Primary · CTAs · Active states", 11, "#FFFFFF", f.id, "semibold"));
    out.push(R("Use2", bx + 20, y + 646, 340, 30, "#EDE9FE", f.id, 8));
    out.push(T("Use2T", bx + 34, y + 653, 300, 16, "Secondary · Surfaces · Emphasis", 11, A, f.id, "semibold"));
    out.push(R("Use3", bx + 20, y + 682, 340, 30, "#F8FAFC", f.id, 8));
    out.push(R("Use3B", bx + 20, y + 682, 340, 30, "transparent", f.id, 8));
    out.push(T("Use3T", bx + 34, y + 689, 300, 16, "Neutral · Backgrounds · Text", 11, "#475569", f.id, "semibold"));

    out.push(T("AccT", bx + 20, y + 728, 300, 18, "Accessibility", 13, "#111827", f.id, "semibold"));
    out.push(R("Acc", bx + 20, y + 750, 340, 96, "#FFFFFF", f.id, 14));
    out.push(T("Acc1", bx + 36, y + 768, 310, 16, "• WCAG AA contrast (4.5:1) on body text", 11, "#334155", f.id, "medium"));
    out.push(T("Acc2", bx + 36, y + 790, 310, 16, "• Minimum 44px touch targets", 11, "#334155", f.id, "medium"));
    out.push(T("Acc3", bx + 36, y + 812, 310, 16, "• Visible focus rings on every input", 11, "#334155", f.id, "medium"));

    out.push(R("Foot", bx, y + H - 70, W, 70, "#1E1B4B", f.id, 0));
    out.push(T("FootT", bx + 20, y + H - 50, 340, 18, `${name} · Design Sheet v1.0`, 13, "#FFFFFF", f.id, "bold"));
    out.push(T("FootS", bx + 20, y + H - 28, 340, 16, "Patterns · Specimens · Guidelines", 11, "#C4B5FD", f.id, "medium"));
  }

  return out;
}

// Curated Unsplash stock (URLs already proven to render in this app)
export const IM = {
  avatarMan: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
  avatarMan2: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
  avatarMan3: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80",
  avatarWoman: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
  avatarWoman2: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
  avatarWoman3: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80",
  avatarWoman4: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
  avatarWoman5: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80",
  workspace: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=640&auto=format&fit=crop&q=80",
  analytics: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=640&auto=format&fit=crop&q=80",
  code: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=640&auto=format&fit=crop&q=80",
  abstract: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=640&auto=format&fit=crop&q=80",
  aiAbstract: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=640&auto=format&fit=crop&q=80",
  beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=640&auto=format&fit=crop&q=80",
  paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=640&auto=format&fit=crop&q=80",
  tokyo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=640&auto=format&fit=crop&q=80",
  bali: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=640&auto=format&fit=crop&q=80",
  nyc: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=640&auto=format&fit=crop&q=80",
  hotelPool: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=640&auto=format&fit=crop&q=80",
  hotelRoom: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=640&auto=format&fit=crop&q=80",
  plane: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=640&auto=format&fit=crop&q=80",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=80",
  ramen: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=80",
  steak: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=500&auto=format&fit=crop&q=80",
  coffee: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&auto=format&fit=crop&q=80",
  dessert: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500&auto=format&fit=crop&q=80",
  gym: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500&auto=format&fit=crop&q=80",
  run: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&auto=format&fit=crop&q=80",
  yoga: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&auto=format&fit=crop&q=80",
  bike: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=80",
  concert: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80",
  vinyl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80",
  headphones: "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?w=500&auto=format&fit=crop&q=80",
  dress: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop&q=80",
  watch: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80",
  sneakers: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80",
  blazer: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=500&auto=format&fit=crop&q=80",
  fashion: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=640&auto=format&fit=crop&q=80",
  house1: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=640&auto=format&fit=crop&q=80",
  house2: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=640&auto=format&fit=crop&q=80",
  house3: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=640&auto=format&fit=crop&q=80",
  interior: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=640&auto=format&fit=crop&q=80",
  apartment: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=640&auto=format&fit=crop&q=80",
  doctor: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80",
  doctorWoman: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80",
  clinic: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=640&auto=format&fit=crop&q=80",
  nft1: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500&auto=format&fit=crop&q=80",
  nft2: "https://images.unsplash.com/photo-1639322537228-f710d846310a?w=500&auto=format&fit=crop&q=80",
  nft3: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop&q=80",
  team: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=640&auto=format&fit=crop&q=80",
};