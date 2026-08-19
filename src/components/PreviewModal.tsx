import React, { useState, useRef, useEffect } from "react";
import { X, Smartphone, Tablet, Monitor, RotateCcw, Maximize2, Minimize2 } from "lucide-react";
import { VectorLayer } from "../types";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  layers: VectorLayer[];
  activePreset: any;
}

type DeviceMode = "mobile" | "tablet" | "desktop";

const DEVICE_CONFIGS: Record<DeviceMode, { width: number; height: number; label: string; Icon: typeof Smartphone }> = {
  mobile: { width: 375, height: 812, label: "Mobile", Icon: Smartphone },
  tablet: { width: 768, height: 1024, label: "Tablet", Icon: Tablet },
  desktop: { width: 1440, height: 900, label: "Desktop", Icon: Monitor },
};

export default function PreviewModal({ isOpen, onClose, layers, activePreset }: PreviewModalProps) {
  const [device, setDevice] = useState<DeviceMode>("mobile");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeContainerRef = useRef<HTMLDivElement>(null);

  const config = DEVICE_CONFIGS[device];

  // Calculate scale to fit the preview in the available space
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const maxW = container.clientWidth - 80;
    const maxH = container.clientHeight - 80;
    const scaleX = maxW / config.width;
    const scaleY = maxH / config.height;
    setScale(Math.min(scaleX, scaleY, 1));
  }, [device, config.width, config.height, isOpen]);

  // Filter out style-guide layers for preview
  const previewLayers = layers.filter(
    (l) =>
      !l.id.startsWith("style-guide") &&
      !l.id.startsWith("sg-") &&
      l.parentId !== "style-guide" &&
      !(l.parentId && l.parentId.startsWith("style-guide-")) &&
      !(l.parentId && l.parentId.startsWith("sg-")) &&
      l.id !== "design-system-spec-canvas"
  );

  // Get the bounding box of all layers
  const minX = Math.min(...previewLayers.map((l) => l.x), 0);
  const minY = Math.min(...previewLayers.map((l) => l.y), 0);
  const maxX = Math.max(...previewLayers.map((l) => l.x + l.width), config.width);
  const maxY = Math.max(...previewLayers.map((l) => l.y + l.height), config.height);

  // Find root frames (top-level containers)
  const rootFrames = previewLayers.filter((l) => l.type === "frame" && !l.parentId);

  // Build interactive HTML for the iframe
  const buildPreviewHTML = () => {
    const sortedLayers = [...previewLayers].sort((a, b) => {
      if (a.type === "frame" && b.type !== "frame") return -1;
      if (a.type !== "frame" && b.type === "frame") return 1;
      return 0;
    });

    const renderToHTML = (layer: VectorLayer, allLayers: VectorLayer[]): string => {
      const children = allLayers.filter((l) => l.parentId === layer.id);
      const isFrame = layer.type === "frame";
      const isText = layer.type === "text";

      const style: string[] = [
        `position:absolute`,
        `left:${layer.x - minX}px`,
        `top:${layer.y - minY}px`,
        `width:${layer.width}px`,
        `height:${layer.height}px`,
        `opacity:${layer.opacity}`,
        `box-sizing:border-box`,
      ];

      if (layer.borderRadius) style.push(`border-radius:${layer.borderRadius}px`);
      if (layer.stroke && layer.stroke !== "transparent" && layer.strokeWidth) {
        style.push(`border:${layer.strokeWidth}px solid ${layer.stroke}`);
      }
      if (layer.fill && layer.fill !== "transparent") {
        style.push(`background-color:${layer.fill}`);
      }
      if (isFrame) style.push(`overflow:hidden`);

      const styleStr = style.join(";");

      if (isText) {
        const fontWeightMap: Record<string, number> = { normal: 400, medium: 500, semibold: 600, bold: 700 };
        const textStyle = [
          `color:${layer.color || "#000"}`,
          `font-size:${layer.fontSize || 14}px`,
          `font-weight:${fontWeightMap[layer.fontWeight || "normal"]}`,
          `font-family:${layer.fontFamily || "system-ui, sans-serif"}`,
          `line-height:1.4`,
          `width:100%`,
          `text-align:${layer.textAlign || "left"}`,
          `white-space:pre-wrap`,
          `word-break:break-word`,
          `display:flex`,
          `align-items:center`,
          `padding:0 8px`,
        ].join(";");

        return `<div style="${styleStr}"><span style="${textStyle}">${layer.text || ""}</span></div>`;
      }

      const childHTML = children.map((c) => renderToHTML(c, allLayers)).join("");
      return `<div style="${styleStr}">${childHTML}</div>`;
    };

    const bodyContent = sortedLayers.map((l) => renderToHTML(l, sortedLayers)).join("");

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>App Preview</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 100%; height: 100%; overflow: hidden;
    background: #fff;
    font-family: system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  .canvas {
    position: relative;
    width: ${maxX - minX}px;
    height: ${maxY - minY}px;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
  }
  .canvas::-webkit-scrollbar { width: 0; height: 0; }
  button, a, [role="button"] { cursor: pointer; }
  input, textarea { pointer-events: auto; }
  .scrollable { overflow-y: auto; -webkit-overflow-scrolling: touch; }
</style>
</head>
<body>
<div class="canvas" id="app">
${bodyContent}
</div>
<script>
  // Make the canvas scrollable to content
  const canvas = document.getElementById('app');
  if (canvas) {
    canvas.style.minWidth = '100%';
    canvas.style.minHeight = '100%';
  }

  // Add interactivity hints
  document.querySelectorAll('button, [role="button"], a').forEach(el => {
    el.addEventListener('click', (e) => {
      el.style.transform = 'scale(0.97)';
      el.style.transition = 'transform 0.1s ease';
      setTimeout(() => { el.style.transform = ''; }, 150);
    });
  });

  // Enable scroll containers
  document.querySelectorAll('div').forEach(el => {
    const style = window.getComputedStyle(el);
    if (el.scrollHeight > el.clientHeight + 10) {
      el.classList.add('scrollable');
    }
  });
</script>
</body>
</html>`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-md">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal */}
      <div
        className={`relative bg-[#0e0e12] rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden ${
          isFullscreen ? "inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]" : "w-[90vw] h-[85vh] max-w-[1600px]"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-white tracking-wide">Live App Preview</h2>
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
              {(Object.keys(DEVICE_CONFIGS) as DeviceMode[]).map((mode) => {
                const { Icon, label } = DEVICE_CONFIGS[mode];
                return (
                  <button
                    key={mode}
                    onClick={() => setDevice(mode)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                      device === mode
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                    title={label}
                  >
                    <Icon size={13} />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 font-mono">
              {config.width} x {config.height}
            </span>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              title="Close preview"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div ref={containerRef} className="flex-1 flex items-center justify-center overflow-auto p-6 bg-[#0a0a0f]">
          {/* Device Frame */}
          <div
            className="relative shrink-0 bg-white rounded-[2rem] shadow-[0_0_60px_rgba(0,0,0,0.5)] overflow-hidden border-[3px] border-zinc-800"
            style={{
              width: config.width * scale,
              height: config.height * scale,
              transition: "width 0.3s, height 0.3s",
            }}
          >
            {/* Status bar for mobile */}
            {device === "mobile" && (
              <div className="absolute top-0 left-0 right-0 h-[44px] bg-black/5 flex items-end justify-between px-6 pb-1 z-10" style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: config.width }}>
                <span className="text-[12px] font-semibold text-black">9:41</span>
                <div className="flex items-center gap-1">
                  <svg width="16" height="12" viewBox="0 0 16 12" fill="black"><rect x="0" y="4" width="3" height="8" rx="0.5"/><rect x="4" y="2" width="3" height="10" rx="0.5"/><rect x="8" y="0" width="3" height="12" rx="0.5"/><rect x="12" y="3" width="3" height="9" rx="0.5"/></svg>
                  <svg width="16" height="12" viewBox="0 0 24 16" fill="black"><rect x="0" y="0" width="22" height="14" rx="2" stroke="black" strokeWidth="1.5" fill="none"/><rect x="22" y="4" width="2" height="6" rx="1" fill="black"/><rect x="2" y="2" width="16" height="10" rx="1" fill="black"/></svg>
                </div>
              </div>
            )}

            {/* Tab bar for tablet */}
            {device === "tablet" && (
              <div className="absolute top-0 left-0 right-0 h-[20px] bg-black/5 flex items-center justify-center z-10" style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: config.width }}>
                <div className="w-24 h-1 bg-black/20 rounded-full" />
              </div>
            )}

            {/* Scaled content */}
            <div
              ref={iframeContainerRef}
              style={{
                width: config.width,
                height: config.height,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                overflow: "hidden",
              }}
            >
              <iframe
                srcDoc={buildPreviewHTML()}
                title="App Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin"
                style={{ pointerEvents: "auto" }}
              />
            </div>

            {/* Home indicator for mobile */}
            {device === "mobile" && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10" style={{ transform: `translateX(-50%) scale(${scale})`, transformOrigin: "bottom center" }}>
                <div className="w-[120px] h-[4px] bg-black/20 rounded-full" />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-2.5 border-t border-white/10 shrink-0 bg-[#0e0e12]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[11px] text-gray-400">
              {previewLayers.length} elements rendered
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (iframeContainerRef.current) {
                  const iframe = iframeContainerRef.current.querySelector("iframe");
                  if (iframe) iframe.src = iframe.src;
                }
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <RotateCcw size={12} />
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
