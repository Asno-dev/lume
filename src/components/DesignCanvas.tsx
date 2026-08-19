import React, { useRef, useState, useEffect } from "react";
import { ToolMode, VectorLayer, Viewport } from "../types";
import { Sparkles, Trash2, X, Sliders, Check, Command, SlidersHorizontal, Eye, ZoomIn, ZoomOut, Maximize2, Undo2, Redo2, ChevronUp, ChevronDown, Code } from "lucide-react";
import DesignSystemSpec from "./DesignSystemSpec";

interface DesignCanvasProps {
  layers: VectorLayer[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  toolMode: ToolMode;
  setToolMode: (mode: ToolMode) => void;
  viewport: Viewport;
  setViewport: (viewport: Viewport | ((prev: Viewport) => Viewport)) => void;
  onUpdateLayer: (id: string, updates: Partial<VectorLayer>) => void;
  onAddLayer: (layer: VectorLayer) => void;
  onAddPreset?: (presetLayers: VectorLayer[], dropCoords?: { x: number; y: number }) => void;
  canvasBg: string;
  showGrid: boolean;
  mode: "view" | "edit";
  onDeleteLayer: (id: string) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  activePreset: any;
  onUpdatePreset: (updated: any) => void;
  onOpenExport?: () => void;
  onOpenSpec?: () => void;
  onSyncFromLayout?: () => void;
  aiDrawingCursor?: {
    x: number;
    y: number;
    visible: boolean;
    targetName?: string;
    activeType?: string;
  } | null;
}

type ResizeHandle = "tl" | "tc" | "tr" | "ml" | "mr" | "bl" | "bc" | "br";

export default function DesignCanvas({
  layers,
  selectedId,
  setSelectedId,
  toolMode,
  setToolMode,
  viewport,
  setViewport,
  onUpdateLayer,
  onAddLayer,
  onAddPreset,
  canvasBg,
  showGrid,
  mode,
  onDeleteLayer,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  activePreset,
  onUpdatePreset,
  onOpenExport,
  onOpenSpec,
  onSyncFromLayout,
  aiDrawingCursor = null,
}: DesignCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Floating connected properties popup states
  const [showAiInput, setShowAiInput] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiApplying, setIsAiApplying] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [toast, setToast] = useState<{ message: string; x: number; y: number } | null>(null);

  // Dragging and interaction states
  const [dragState, setDragState] = useState<{
    type: "none" | "move" | "resize" | "draw" | "pan";
    activeHandle?: ResizeHandle;
    startX: number;
    startY: number;
    startLayers: VectorLayer[]; // Snapshots
    startViewportX?: number;
    startViewportY?: number;
    tempId?: string; // For drawing
  }>({ type: "none", startX: 0, startY: 0, startLayers: [] });

  // Keyboard Spacebar Panning Mode Tracker
  const [spacePressed, setSpacePressed] = useState(false);
  const [utilsExpanded, setUtilsExpanded] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isTextInput = activeEl?.tagName === "TEXTAREA" || activeEl?.tagName === "INPUT" || (activeEl as HTMLElement)?.isContentEditable;
      if (e.code === "Space" && !isTextInput) {
        setSpacePressed(true);
        e.preventDefault();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setSpacePressed(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Trackpad zoom and wheel panning support
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      // Prevent default browser zooming/panning
      e.preventDefault();

      if (e.ctrlKey) {
        // Zooming action (Ctrl + Wheel)
        const zoomFactor = 1.08;
        const delta = -e.deltaY;
        const factor = delta > 0 ? zoomFactor : 1 / zoomFactor;

        setViewport((prev) => {
          const nextZoom = Math.min(Math.max(prev.zoom * factor, 0.15), 4);
          
          const rect = container.getBoundingClientRect();
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;

          const localX = (mouseX - prev.x) / prev.zoom;
          const localY = (mouseY - prev.y) / prev.zoom;

          return {
            x: mouseX - localX * nextZoom,
            y: mouseY - localY * nextZoom,
            zoom: nextZoom,
          };
        });
      } else {
        // Panning action (standard scroll)
        setViewport((prev) => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }));
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [setViewport]);

  const getCanvasLocalCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left - viewport.x) / viewport.zoom,
      y: (clientY - rect.top - viewport.y) / viewport.zoom,
    };
  };

  // Drag and Drop presets handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const dataStr = e.dataTransfer.getData("application/json");
      if (!dataStr) return;
      const presetLayers = JSON.parse(dataStr);
      if (!Array.isArray(presetLayers) || presetLayers.length === 0) return;

      const dropCoords = getCanvasLocalCoords(e.clientX, e.clientY);
      if (onAddPreset) {
        onAddPreset(presetLayers, dropCoords);
      }
    } catch (err) {
      console.error("Drop Preset Error:", err);
    }
  };

  // 1. Mouse Actions: Start Drag / Resize / Draw / Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const isMiddleClick = e.button === 1;
    const isPanMode = toolMode === "pan" || spacePressed || isMiddleClick || mode === "view";

    const coords = getCanvasLocalCoords(e.clientX, e.clientY);

    if (isPanMode) {
      setDragState({
        type: "pan",
        startX: e.clientX,
        startY: e.clientY,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        startLayers: [],
      });
      return;
    }

    if (toolMode !== "select") {
      // Create a brand new layer by drawing
      const newId = `layer-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const drawingLayer: VectorLayer = {
        id: newId,
        type: toolMode,
        name: `New ${toolMode.charAt(0).toUpperCase() + toolMode.slice(1)}`,
        x: coords.x,
        y: coords.y,
        width: 10,
        height: 10,
        fill: toolMode === "text" ? "transparent" : "#3B82F6",
        opacity: 1,
        borderRadius: toolMode === "frame" ? 12 : 0,
        text: toolMode === "text" ? "Click to edit text" : undefined,
        fontSize: toolMode === "text" ? 16 : undefined,
        fontWeight: toolMode === "text" ? "medium" : undefined,
        color: toolMode === "text" ? "#111827" : undefined,
        textAlign: toolMode === "text" ? "left" : undefined,
      };

      onAddLayer(drawingLayer);
      setSelectedId(newId);

      setDragState({
        type: "draw",
        startX: coords.x,
        startY: coords.y,
        tempId: newId,
        startLayers: [drawingLayer],
      });
      return;
    }

    // Default Pointer Selection mode.
    // Click on empty space clears selection
    setSelectedId(null);
  };

  // 2. Clicked on a specific layer element directly
  const handleLayerMouseDown = (layer: VectorLayer, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Click on shades to copy hex
    if (layer.id.includes("sg-spec-shade-box-") || layer.id.includes("sg-spec-shade-num-")) {
      let shadeHex = layer.fill;
      if (layer.id.includes("sg-spec-shade-num-")) {
        // If clicking label, find corresponding box layer
        const parts = layer.id.split("-");
        const idx = parts[4];
        const sIdx = parts[5];
        const boxLayer = layers.find((l) => l.id.startsWith(`sg-spec-shade-box-${idx}-${sIdx}-`));
        if (boxLayer) {
          shadeHex = boxLayer.fill;
        }
      }
      if (shadeHex && shadeHex !== "transparent" && shadeHex !== "none") {
        navigator.clipboard.writeText(shadeHex.toUpperCase());
        setToast({
          message: `COPIED ${shadeHex.toUpperCase()}`,
          x: layer.x + layer.width / 2,
          y: layer.y - 15,
        });
        setTimeout(() => setToast(null), 1500);
        return;
      }
    }

    // Click on full solid color palette elements to open the design system spec modal
    const isFullColorSwatch = 
      layer.id.includes("sg-color-slip-circle-") || 
      layer.id.includes("sg-spec-color-card-") || 
      layer.id.includes("sg-color-slip-bg-") ||
      layer.id.includes("sg-spec-color-row-") ||
      layer.id.includes("sg-comb-row-prim-circle-") ||
      layer.id.includes("sg-comb-row-sec-circle-") ||
      layer.id.includes("sg-comb-row-ter-circle-");

    if (isFullColorSwatch && onOpenSpec) {
      onOpenSpec();
      return;
    }

    let targetLayer = layer;
    if (mode === "view") {
      // Trace up parent chain to find the outermost ancestor layer (root layout block)
      let current = layer;
      while (current.parentId) {
        const parent = layers.find((l) => l.id === current.parentId);
        if (!parent) break;
        current = parent;
      }
      targetLayer = current;
    }

    if (toolMode === "pan" || spacePressed) return;

    setSelectedId(targetLayer.id);

    const coords = getCanvasLocalCoords(e.clientX, e.clientY);

    setDragState({
      type: "move",
      startX: coords.x,
      startY: coords.y,
      startLayers: JSON.parse(JSON.stringify(layers)), // Keep snapshot of current layer coordinates
    });
  };

  // 3. Clicked on a Resize Handle
  const handleHandleMouseDown = (handle: ResizeHandle, e: React.MouseEvent) => {
    e.stopPropagation();
    const coords = getCanvasLocalCoords(e.clientX, e.clientY);

    setDragState({
      type: "resize",
      activeHandle: handle,
      startX: coords.x,
      startY: coords.y,
      startLayers: JSON.parse(JSON.stringify(layers)), // Keep snapshot of current dimensions
    });
  };

  // 4. Mouse Drag Movement Handler
  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragState.type === "none") return;

    if (dragState.type === "pan") {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      setViewport({
        x: (dragState.startViewportX || 0) + dx,
        y: (dragState.startViewportY || 0) + dy,
        zoom: viewport.zoom,
      });
      return;
    }

    const coords = getCanvasLocalCoords(e.clientX, e.clientY);

    if (dragState.type === "draw" && dragState.tempId) {
      const dx = coords.x - dragState.startX;
      const dy = coords.y - dragState.startY;

      const updatedWidth = Math.max(10, Math.abs(dx));
      const updatedHeight = Math.max(10, Math.abs(dy));
      const updatedX = dx < 0 ? coords.x : dragState.startX;
      const updatedY = dy < 0 ? coords.y : dragState.startY;

      onUpdateLayer(dragState.tempId, {
        x: updatedX,
        y: updatedY,
        width: updatedWidth,
        height: updatedHeight,
      });
      return;
    }

    if (dragState.type === "move" && selectedId) {
      const dx = coords.x - dragState.startX;
      const dy = coords.y - dragState.startY;

      const snapShot = dragState.startLayers.find((l) => l.id === selectedId);
      if (snapShot) {
        onUpdateLayer(selectedId, {
          x: snapShot.x + dx,
          y: snapShot.y + dy,
        });
      }
      return;
    }

    if (dragState.type === "resize" && selectedId && dragState.activeHandle) {
      const dx = coords.x - dragState.startX;
      const dy = coords.y - dragState.startY;

      const snapShot = dragState.startLayers.find((l) => l.id === selectedId);
      if (!snapShot) return;

      const handle = dragState.activeHandle;
      let newX = snapShot.x;
      let newY = snapShot.y;
      let newW = snapShot.width;
      let newH = snapShot.height;

      // Handle horizontal resize variables
      if (handle.includes("l")) {
        newW = Math.max(10, snapShot.width - dx);
        newX = snapShot.x + (snapShot.width - newW);
      } else if (handle.includes("r")) {
        newW = Math.max(10, snapShot.width + dx);
      }

      // Handle vertical resize variables
      if (handle.includes("t")) {
        newH = Math.max(10, snapShot.height - dy);
        newY = snapShot.y + (snapShot.height - newH);
      } else if (handle.includes("b")) {
        newH = Math.max(10, snapShot.height + dy);
      }

      onUpdateLayer(selectedId, {
        x: newX,
        y: newY,
        width: newW,
        height: newH,
      });
    }
  };

  // 5. Mouse Interaction Released
  const handleMouseUp = () => {
    if (dragState.type === "draw") {
      setToolMode("select"); // Return back to pointers automatically
    }
    setDragState({ type: "none", startX: 0, startY: 0, startLayers: [] });
  };

  // Retrieve active selected layer dimensions for bounding box handles
  const selectedLayer = layers.find((l) => l.id === selectedId);

  // Generate 8 resize handle coordinates
  const getHandles = (layer: VectorLayer) => {
    const pad = 4; // handle size
    const w = layer.width;
    const h = layer.height;

    return {
      tl: { x: layer.x - pad, y: layer.y - pad, cursor: "nwse-resize" },
      tc: { x: layer.x + w / 2 - pad, y: layer.y - pad, cursor: "ns-resize" },
      tr: { x: layer.x + w - pad, y: layer.y - pad, cursor: "nesw-resize" },
      ml: { x: layer.x - pad, y: layer.y + h / 2 - pad, cursor: "ew-resize" },
      mr: { x: layer.x + w - pad, y: layer.y + h / 2 - pad, cursor: "ew-resize" },
      bl: { x: layer.x - pad, y: layer.y + h - pad, cursor: "nesw-resize" },
      bc: { x: layer.x + w / 2 - pad, y: layer.y + h - pad, cursor: "ns-resize" },
      br: { x: layer.x + w - pad, y: layer.y + h - pad, cursor: "nwse-resize" },
    };
  };

  return (
    <div
      id="canvas-viewport-container"
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`flex-1 overflow-hidden relative outline-none select-none ${
        spacePressed || toolMode === "pan"
          ? "cursor-grab active:cursor-grabbing"
          : toolMode === "text"
          ? "cursor-text"
          : toolMode !== "select"
          ? "cursor-crosshair"
          : "cursor-default"
      }`}
      style={{ backgroundColor: "#141416" }}
    >
      {/* Dynamic Grid Background Pattern */}
      {showGrid && (
        <div
          id="grid-backdrop-overlay"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)
            `,
            backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px`,
            backgroundPosition: `${viewport.x}px ${viewport.y}px`,
          }}
        />
      )}

      {/* Infinite Transform Stage */}
      <div
        id="transform-stage"
        className="absolute inset-0 pointer-events-none origin-top-left"
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        }}
      >
        {toast && (
          <div
            className="absolute z-[99999] px-2 py-1 rounded bg-zinc-900 text-emerald-400 text-[8px] font-mono font-bold tracking-widest border border-zinc-700/80 shadow-2xl pointer-events-none transition-all duration-300"
            style={{
              left: `${toast.x}px`,
              top: `${toast.y}px`,
              transform: "translate(-50%, -100%) scale(1)",
            }}
          >
            ✓ {toast.message}
          </div>
        )}

        {/* Vector Elements Layer Renderer */}
        {layers.map((layer, index) => {
          const isSelected = layer.id === selectedId;

          return (
            <React.Fragment key={layer.id}>
              {/* Layout / Page Name tiny floating label above frames */}
              {layer.type === "frame" && (
                <div
                  className="absolute text-[13px] font-sans font-black uppercase tracking-wider text-slate-700/90 dark:text-slate-300 select-none pointer-events-none"
                  style={{
                    left: `${layer.x + 2}px`,
                    top: `${layer.y - 22}px`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {layer.name}
                </div>
              )}

              <div
                id={`canvas-layer-element-${layer.id}`}
                onMouseDown={(e) => handleLayerMouseDown(layer, e)}
              className={`absolute select-none pointer-events-auto ${
                toolMode === "select" && (mode === "edit" || (mode === "view" && !layer.parentId)) ? "hover:ring-2 hover:ring-slate-400/50" : ""
              }`}
              style={{
                left: `${layer.x}px`,
                top: `${layer.y}px`,
                width: `${layer.width}px`,
                height: `${layer.height}px`,
                backgroundColor: layer.type !== "text" ? layer.fill : "transparent",
                backgroundImage: (layer.type !== "text" && layer.imageUrl) ? `url(${layer.imageUrl})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                borderStyle: layer.stroke ? "solid" : "none",
                borderColor: layer.stroke || "transparent",
                borderWidth: layer.stroke ? `${layer.strokeWidth || 1}px` : "0px",
                borderRadius: layer.type === "circle" ? "50%" : layer.borderRadius ? `${layer.borderRadius}px` : "0px",
                opacity: layer.opacity,
                zIndex: index + 1,
              }}
            >
              {layer.id === "design-system-spec-canvas" ? (
                <DesignSystemSpec activePreset={activePreset} onUpdatePreset={onUpdatePreset} inline={true} onSyncFromLayout={onSyncFromLayout} />
              ) : (
                <>
                  {/* If layer is a circle, add circle style */}
                  {layer.type === "circle" && (
                    <div
                      className="w-full h-full"
                      style={{
                        borderRadius: "50%",
                        backgroundColor: layer.imageUrl ? "transparent" : layer.fill,
                        backgroundImage: layer.imageUrl ? `url(${layer.imageUrl})` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }}
                    />
                  )}

                  {/* If layer is text, render actual styled typography */}
                  {layer.type === "text" && (
                    <div
                      className="w-full h-full overflow-hidden leading-normal flex"
                      style={{
                        fontSize: `${layer.fontSize || 14}px`,
                        fontWeight: layer.fontWeight || "normal",
                        color: layer.color || "#000000",
                        justifyContent:
                          layer.textAlign === "center"
                            ? "center"
                            : layer.textAlign === "right"
                            ? "flex-end"
                            : "flex-start",
                        alignItems: "center",
                        textAlign: layer.textAlign || "left",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {layer.text}
                    </div>
                  )}
                </>
              )}
            </div>
          </React.Fragment>
          );
        })}

        {/* Render selection bounding box and 8 interactive resize handles */}
        {selectedLayer && toolMode === "select" && (mode === "edit" || (mode === "view" && !selectedLayer.parentId)) && (() => {
          return (
            <>
              {/* Outline Bounding Box with no extra borders around the element outline itself (no border on top side) */}
              <div
                id="selected-layer-outline"
                className="absolute border-b border-l border-r border-zinc-400 pointer-events-none"
                style={{
                  left: `${selectedLayer.x}px`,
                  top: `${selectedLayer.y}px`,
                  width: `${selectedLayer.width}px`,
                  height: `${selectedLayer.height}px`,
                }}
              />

              {/* Coordinate Tooltip Overlay */}
              <div
                id="selected-layer-tooltip"
                className="absolute bg-zinc-500 text-[9px] text-white font-mono px-1 rounded -top-5 left-0 shadow-sm pointer-events-none"
                style={{
                  left: `${selectedLayer.x}px`,
                  top: `${selectedLayer.y}px`,
                }}
              >
                W:{Math.round(selectedLayer.width)} H:{Math.round(selectedLayer.height)}
              </div>

              {/* 8 Resize handles */}
              {Object.entries(getHandles(selectedLayer)).map(([handleName, hCoords]) => (
                <div
                  key={handleName}
                  id={`resize-handle-${handleName}`}
                  onMouseDown={(e) => handleHandleMouseDown(handleName as ResizeHandle, e)}
                  className="absolute w-2 h-2 bg-white border border-zinc-500 rounded-sm pointer-events-auto shadow-sm"
                  style={{
                    left: `${hCoords.x}px`,
                    top: `${hCoords.y}px`,
                    cursor: hCoords.cursor,
                    zIndex: 1000,
                  }}
                />
              ))}
            </>
          );
        })()}

        {/* Magic Lively AI Agent Drawing Cursor overlay */}
        {aiDrawingCursor && aiDrawingCursor.visible && (
          <div
            id="magic-ai-drawing-cursor"
            className="absolute transition-all duration-100 ease-out z-[9999] pointer-events-none"
            style={{
              left: `${aiDrawingCursor.x}px`,
              top: `${aiDrawingCursor.y}px`,
              transform: "translate(-2px, -2px)",
            }}
          >
            {/* Precision crosshair target */}
            <div className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <div className="w-[1px] h-4 bg-purple-400/60 absolute" />
              <div className="h-[1px] w-4 bg-purple-400/60 absolute" />
            </div>

            {/* Glowing neon radar pulsing rings */}
            <div className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-purple-500/30 bg-purple-500/10 animate-ping" />
            <div className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-amber-500/30 bg-amber-500/5 animate-pulse" />

            {/* Laser precision vector tip */}
            <svg
              className="w-5 h-5 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)] text-purple-400 fill-purple-600 rotate-[15deg]"
              viewBox="0 0 24 24"
            >
              <path
                stroke="white"
                strokeWidth="1.5"
                d="M5.5 3.219l14.156 5.414c1.109.424 1.127 1.984.032 2.435l-5.631 2.316-2.316 5.631c-.451 1.095-2.011 1.077-2.435-.032L3.892 4.827c-.424-1.109 1.109-1.109 1.608-.608z"
              />
            </svg>

            {/* Live Synthesis Hovering Badge with Sparkles */}
            <div className="absolute left-5 top-5 bg-zinc-950/95 border border-purple-500/40 px-2.5 py-1 rounded-full shadow-[0_4px_25px_rgba(168,85,247,0.25)] text-[10px] font-bold text-purple-200 flex items-center gap-1.5 whitespace-nowrap animate-bounce">
              <Sparkles size={11} className="text-purple-400 animate-pulse" />
              <span>Drafting {aiDrawingCursor.targetName || "Component"}</span>
              <span className="text-[8px] font-mono font-normal text-amber-300 opacity-80 border-l border-zinc-800 pl-1.5 capitalize">
                {aiDrawingCursor.activeType || "element"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Zoom and Zoom Out floating collapsible bottom-left vertical pill */}
      <div
        id="canvas-zoom-pill"
        className="absolute bottom-4 left-4 z-20 flex flex-col items-center bg-zinc-900/90 border border-zinc-800 p-2 rounded-2xl shadow-2xl backdrop-blur-md transition-all gap-2 w-11"
      >
        {/* Chevron toggle button to collapse/expand */}
        <button
          onClick={() => setUtilsExpanded(!utilsExpanded)}
          className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition cursor-pointer flex items-center justify-center"
          title={utilsExpanded ? "Collapse Utilities" : "Expand Utilities"}
        >
          {utilsExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>

        {utilsExpanded && (
          <>
            <div className="w-6 h-[1px] bg-zinc-800"></div>

            {/* Undo Action */}
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className={`p-1.5 rounded-full transition flex items-center justify-center ${
                canUndo
                  ? "hover:bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
                  : "text-zinc-700 cursor-not-allowed"
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={13} />
            </button>

            {/* Redo Action */}
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className={`p-1.5 rounded-full transition flex items-center justify-center ${
                canRedo
                  ? "hover:bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
                  : "text-zinc-700 cursor-not-allowed"
              }`}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 size={13} />
            </button>

            <div className="w-6 h-[1px] bg-zinc-800"></div>

            {/* Zoom In */}
            <button
              onClick={() => setViewport((v) => ({ ...v, zoom: Math.min(v.zoom + 0.1, 3) }))}
              className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer flex items-center justify-center"
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>

            {/* Zoom Text */}
            <span className="text-[9px] font-mono font-bold text-zinc-300 text-center select-none py-0.5 leading-none">
              {Math.round(viewport.zoom * 100)}%
            </span>

            {/* Zoom Out */}
            <button
              onClick={() => setViewport((v) => ({ ...v, zoom: Math.max(v.zoom - 0.1, 0.2) }))}
              className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer flex items-center justify-center"
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>

            <div className="w-6 h-[1px] bg-zinc-800"></div>

            {/* Fit Zoom */}
            <button
              onClick={() => setViewport({ zoom: 1, x: 100, y: 100 })}
              className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer flex items-center justify-center"
              title="Reset View"
            >
              <Maximize2 size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
