import { VectorLayer } from "../types";

export type FrameKind = "design-system" | "style-guide" | "design-sheet" | "layout";

export function classifyFrame(layer: VectorLayer): FrameKind {
  const id = (layer.id || "").toLowerCase();
  const name = (layer.name || "").toLowerCase().trim();
  if (id === "design-system-spec-canvas") return "design-system";
  if (name.includes("design system spec")) return "design-system";
  if (name === "components" || name === "foundations" || name === "patterns") return "design-system";
  if (name.includes("foundations") || name.includes("design system")) return "design-system";
  if (name.includes("style guide")) return "style-guide";
  if (name.includes("design sheet")) return "design-sheet";
  if (id.startsWith("style-guide") || id.startsWith("sg-")) return "style-guide";
  return "layout";
}

export const KIND_ORDER: Record<FrameKind, number> = {
  "design-system": 0,
  "style-guide": 1,
  "design-sheet": 2,
  layout: 3,
};

// Re-arranges every top-level artboard into a clean inline sequence:
// Design System -> Style Guide -> Design Sheet -> each layout, side by side,
// so nothing ever renders on top of another artboard.
export function reflowFrames(
  layers: VectorLayer[],
  opts?: { gap?: number; startX?: number; startY?: number }
): VectorLayer[] {
  const gap = opts?.gap ?? 40;
  const startX = opts?.startX ?? 50;
  const startY = opts?.startY ?? 50;

  const topFrames = layers.filter((l) => l.type === "frame" && !l.parentId);
  if (topFrames.length === 0) return layers;

  const sorted = [...topFrames].sort((a, b) => {
    const ka = KIND_ORDER[classifyFrame(a)];
    const kb = KIND_ORDER[classifyFrame(b)];
    if (ka !== kb) return ka - kb;
    return a.x - b.x;
  });

  const newPos = new Map<string, { x: number; y: number }>();
  let cursorX = startX;
  for (const f of sorted) {
    newPos.set(f.id, { x: cursorX, y: startY });
    cursorX += f.width + gap;
  }

  const frameById = new Map(
    layers.filter((l) => l.type === "frame").map((l) => [l.id, l])
  );

  const rootFrameOf = (layer: VectorLayer): VectorLayer | null => {
    let cur: VectorLayer | null = layer;
    let guard = 0;
    while (cur && cur.parentId && guard < 20) {
      cur = frameById.get(cur.parentId) || null;
      guard++;
    }
    return cur && cur.type === "frame" && !cur.parentId ? cur : null;
  };

  return layers.map((l) => {
    const root = l.type === "frame" && !l.parentId ? l : rootFrameOf(l);
    if (!root) return l;
    const target = newPos.get(root.id);
    if (!target) return l;
    const dx = target.x - root.x;
    const dy = target.y - root.y;
    if (dx === 0 && dy === 0) return l;
    return { ...l, x: l.x + dx, y: l.y + dy };
  });
}

// Order frames for display: design system screens first, then layouts.
export function orderedFrames(layers: VectorLayer[]): VectorLayer[] {
  return layers
    .filter((l) => l.type === "frame" && !l.parentId)
    .sort((a, b) => {
      const ka = KIND_ORDER[classifyFrame(a)];
      const kb = KIND_ORDER[classifyFrame(b)];
      if (ka !== kb) return ka - kb;
      return a.x - b.x;
    });
}
