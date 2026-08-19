import React, { useState, useMemo, useCallback } from "react";
import { Smartphone, Tablet, Monitor, X, RotateCcw, ExternalLink } from "lucide-react";
import { VectorLayer } from "../types";

interface PreviewPanelProps {
  layers: VectorLayer[];
  onClose: () => void;
}

type DeviceMode = "mobile" | "tablet" | "desktop";

const DEVICE_CONFIGS: Record<DeviceMode, { width: number; height: number; label: string; Icon: typeof Smartphone; borderRadius: string }> = {
  mobile: { width: 375, height: 812, label: "Mobile", Icon: Smartphone, borderRadius: "2.5rem" },
  tablet: { width: 768, height: 1024, label: "Tablet", Icon: Tablet, borderRadius: "1.5rem" },
  desktop: { width: 1440, height: 900, label: "Desktop", Icon: Monitor, borderRadius: "0.75rem" },
};

function generatePreviewHTML(layers: VectorLayer[], device: DeviceMode): string {
  const config = DEVICE_CONFIGS[device];

  const previewLayers = layers.filter(
    (l) =>
      !l.id.startsWith("style-guide") &&
      !l.id.startsWith("sg-") &&
      l.parentId !== "style-guide" &&
      !(l.parentId && l.parentId.startsWith("style-guide-")) &&
      !(l.parentId && l.parentId.startsWith("sg-")) &&
      l.id !== "design-system-spec-canvas"
  );

  const rootFrames = previewLayers.filter((l) => l.type === "frame" && !l.parentId);
  const layersToRender = rootFrames.length > 0 ? rootFrames : previewLayers;

  const renderLayer = (layer: VectorLayer, allLayers: VectorLayer[], isChild = false): string => {
    const children = allLayers.filter((l) => l.parentId === layer.id);
    const x = isChild ? layer.x : layer.x;
    const y = isChild ? layer.y : layer.y;

    const baseStyles = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: ${layer.width}px;
      height: ${layer.height}px;
      opacity: ${layer.opacity};
      box-sizing: border-box;
      ${layer.borderRadius ? `border-radius: ${layer.borderRadius}px;` : ""}
      ${layer.type === "circle" ? "border-radius: 50%;" : ""}
      ${layer.stroke && layer.stroke !== "transparent" && layer.strokeWidth ? `border: ${layer.strokeWidth}px solid ${layer.stroke};` : ""}
      ${layer.fill && layer.fill !== "transparent" ? `background-color: ${layer.fill};` : ""}
    `;

    if (layer.type === "text") {
      const fontWeightMap: Record<string, number> = {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      };
      return `
        <div style="${baseStyles}">
          <span style="
            color: ${layer.color || "#000"};
            font-size: ${layer.fontSize || 14}px;
            font-weight: ${fontWeightMap[layer.fontWeight || "normal"]};
            font-family: ${layer.fontFamily || "system-ui, sans-serif"};
            line-height: 1.4;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: ${layer.textAlign === "center" ? "center" : layer.textAlign === "right" ? "flex-end" : "flex-start"};
            justify-content: ${layer.textAlign === "center" ? "center" : "flex-start"};
            text-align: ${layer.textAlign || "left"};
            white-space: pre-wrap;
            word-break: break-word;
            padding: 0 4px;
          ">${layer.text || ""}</span>
        </div>
      `;
    }

    if (layer.type === "frame" && children.length > 0) {
      return `
        <div style="${baseStyles} overflow: hidden;">
          ${children.map((child) => renderLayer(child, allLayers, true)).join("")}
        </div>
      `;
    }

    return `<div style="${baseStyles}"></div>`;
  };

  const bodyContent = layersToRender.map((layer) => renderLayer(layer, previewLayers)).join("");

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: system-ui, -apple-system, sans-serif;
          background: #ffffff;
          overflow: hidden;
        }
        .device-frame {
          position: relative;
          width: ${config.width}px;
          height: ${config.height}px;
          overflow: hidden;
          background: white;
        }
      </style>
    </head>
    <body>
      <div class="device-frame">
        ${bodyContent}
      </div>
    </body>
    </html>
  `;
}

export default function PreviewPanel({ layers, onClose }: PreviewPanelProps) {
  const [device, setDevice] = useState<DeviceMode>("mobile");
  const [refreshKey, setRefreshKey] = useState(0);
  const config = DEVICE_CONFIGS[device];

  const previewHTML = useMemo(() => generatePreviewHTML(layers, device), [layers, device, refreshKey]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleOpenExternal = useCallback(() => {
    const blob = new Blob([previewHTML], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  }, [previewHTML]);

  const previewLayers = useMemo(
    () =>
      layers.filter(
        (l) =>
          !l.id.startsWith("style-guide") &&
          !l.id.startsWith("sg-") &&
          l.parentId !== "style-guide" &&
          !(l.parentId && l.parentId.startsWith("style-guide-")) &&
          !(l.parentId && l.parentId.startsWith("sg-")) &&
          l.id !== "design-system-spec-canvas"
      ),
    [layers]
  );

  return (
    <div className="flex flex-col h-full bg-[#0e0e12] border-l border-white/10 shrink-0" style={{ width: "420px" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 shrink-0 bg-[#141418]">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold text-white tracking-wide">Live Preview</h2>
          <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-0.5">
            {(Object.keys(DEVICE_CONFIGS) as DeviceMode[]).map((mode) => {
              const { Icon, label } = DEVICE_CONFIGS[mode];
              return (
                <button
                  key={mode}
                  onClick={() => setDevice(mode)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                    device === mode
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                  title={label}
                >
                  <Icon size={11} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            title="Refresh preview"
          >
            <RotateCcw size={12} />
          </button>
          <button
            onClick={handleOpenExternal}
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            title="Open in new tab"
          >
            <ExternalLink size={12} />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            title="Close preview"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Device info bar */}
      <div className="flex items-center justify-between px-3 py-1 border-b border-white/5 bg-[#111115] shrink-0">
        <span className="text-[9px] text-gray-500 font-mono">
          {config.width} x {config.height}
        </span>
        <span className="text-[9px] text-gray-500">
          {previewLayers.length} elements
        </span>
      </div>

      {/* Preview Area */}
      <div className="flex-1 flex items-start justify-center overflow-auto p-4 bg-[#0a0a0f]">
        <div
          className="relative shrink-0 bg-white overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.5)]"
          style={{
            width: config.width,
            height: config.height,
            borderRadius: config.borderRadius,
            transform: "scale(0.85)",
            transformOrigin: "top center",
          }}
        >
          {/* Status bar for mobile */}
          {device === "mobile" && (
            <div className="absolute top-0 left-0 right-0 h-[44px] bg-black/5 flex items-end justify-between px-7 pb-1 z-50 pointer-events-none">
              <span className="text-[14px] font-semibold text-black">9:41</span>
              <div className="flex items-center gap-1.5">
                <svg width="17" height="12" viewBox="0 0 17 12" fill="black">
                  <rect x="0" y="4" width="3" height="8" rx="0.5" />
                  <rect x="4.5" y="2" width="3" height="10" rx="0.5" />
                  <rect x="9" y="0" width="3" height="12" rx="0.5" />
                  <rect x="13.5" y="3" width="3" height="9" rx="0.5" />
                </svg>
                <svg width="25" height="12" viewBox="0 0 25 12" fill="black">
                  <rect x="0" y="0.5" width="22" height="11" rx="2" stroke="black" strokeWidth="1" fill="none" />
                  <rect x="23" y="3.5" width="2" height="5" rx="1" fill="black" />
                  <rect x="1.5" y="2" width="17" height="8" rx="1" fill="black" />
                </svg>
              </div>
            </div>
          )}

          {/* Notch for mobile */}
          {device === "mobile" && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-black rounded-b-2xl z-50 pointer-events-none" />
          )}

          {/* Iframe for real code preview */}
          <iframe
            key={refreshKey}
            title="Live Preview"
            srcDoc={previewHTML}
            className="absolute inset-0 w-full h-full border-0"
            sandbox="allow-scripts"
            style={{ borderRadius: "inherit" }}
          />

          {/* Home indicator for mobile */}
          {device === "mobile" && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
              <div className="w-[134px] h-[5px] bg-black/20 rounded-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
