import { useState } from "react";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Loader2,
  Type,
  Bold,
  Sliders,
  ChevronLeft,
  ChevronRight,
  MousePointer,
  Layout,
  Square,
  Circle,
  Hand,
  ChevronUp,
  ChevronDown,
  Trash2,
  Palette,
  Image as ImageIcon,
  Crop,
  Layers,
  Wand2,
  RefreshCw,
  SlidersHorizontal,
  SlidersVertical,
  Maximize2,
  Sparkle,
  Lock,
} from "lucide-react";
import { VectorLayer, AISuggestion, ToolMode } from "../types";
import { StylePreset, STYLE_PRESETS } from "../utils/stylePresets";

interface PropertiesSidebarProps {
  selectedLayer: VectorLayer | null;
  onUpdateLayer: (id: string, updates: Partial<VectorLayer>) => void;
  onAlign: (alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  onDeleteLayer: (id: string) => void;
  totalLayers: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeTool: ToolMode;
  setActiveTool: (tool: ToolMode) => void;
  mode: "view" | "edit" | "preview";
  activePreset: StylePreset;
  onSelectPreset: (preset: StylePreset) => void;
  onDropStyleGuide: (preset: StylePreset) => void;
  onSyncFromLayout?: () => void;
}

const TONES = [
  { id: "persuasive", label: "🎯 Conversion" },
  { id: "professional", label: "💼 Corporate" },
  { id: "playful", label: "✨ Playful" },
  { id: "energetic", label: "🔥 Energetic" },
  { id: "minimalist", label: "Sleek" },
];

export default function PropertiesSidebar({
  selectedLayer,
  onUpdateLayer,
  onAlign,
  onDeleteLayer,
  totalLayers,
  isCollapsed,
  onToggleCollapse,
  activeTool,
  setActiveTool,
  mode,
  activePreset,
  onSelectPreset,
  onDropStyleGuide,
  onSyncFromLayout,
}: PropertiesSidebarProps) {
  // AI Copywriter State
  const [selectedTone, setSelectedTone] = useState("persuasive");
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Collapsible sections
  const [toolsExpanded, setToolsExpanded] = useState(false);
  const [showThemesFlyout, setShowThemesFlyout] = useState(false);

  // Common quick color presets
  const PRESET_COLORS = [
    "#3B82F6", // Blue
    "#10B981", // Green
    "#EF4444", // Red
    "#F59E0B", // Orange
    "#8B5CF6", // Purple
    "#EC4899", // Pink
    "#111827", // Dark Slate
    "#F3F4F6", // Off-white
  ];

  const tools = [
    { id: "select", name: "Select (V)", icon: MousePointer },
    { id: "frame", name: "Frame (F)", icon: Layout },
    { id: "rect", name: "Rectangle (R)", icon: Square },
    { id: "circle", name: "Circle (O)", icon: Circle },
    { id: "text", name: "Text (T)", icon: Type },
    { id: "pan", name: "Hand / Pan (H)", icon: Hand },
  ] as const;

  const fetchCopySuggestions = async () => {
    if (!selectedLayer || !selectedLayer.text) return;
    setIsSuggesting(true);

    try {
      const response = await fetch("/api/ai/suggest-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: selectedLayer.text,
          tone: selectedTone,
          context: selectedLayer.name || "UI Label",
        }),
      });

      const data = await response.json();
      if (response.ok && !data.error) {
        setAiSuggestions(data);
      }
    } catch (err) {
      console.error("Copywriter error:", err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleApplySuggestion = (suggestion: string) => {
    if (selectedLayer) {
      onUpdateLayer(selectedLayer.id, { text: suggestion });
    }
  };

  // Check element context type
  const isImageLayer = Boolean(
    selectedLayer &&
      (selectedLayer.imageUrl ||
        (selectedLayer.type === "rect" &&
          (selectedLayer.name.toLowerCase().includes("image") ||
            selectedLayer.name.toLowerCase().includes("avatar") ||
            selectedLayer.name.toLowerCase().includes("photo") ||
            selectedLayer.name.toLowerCase().includes("banner") ||
            selectedLayer.name.toLowerCase().includes("logo") ||
            selectedLayer.name.toLowerCase().includes("thumbnail") ||
            selectedLayer.name.toLowerCase().includes("cover") ||
            selectedLayer.name.toLowerCase().includes("picture"))))
  );

  const isTextLayer = selectedLayer?.type === "text";
  const isFrameLayer = selectedLayer?.type === "frame";
  const isShapeLayer = (selectedLayer?.type === "rect" || selectedLayer?.type === "circle") && !isImageLayer;

  const isStyleGuideLayer = Boolean(
    selectedLayer && (
      selectedLayer.id.startsWith("style-guide-") ||
      selectedLayer.id.startsWith("sg-") ||
      (selectedLayer.parentId && (
        selectedLayer.parentId.startsWith("style-guide-") ||
        selectedLayer.parentId.startsWith("sg-")
      ))
    )
  );

  // Header Title & Badge formatting based on selected item
  const getHeaderDetails = () => {
    if (!selectedLayer) return { title: "Workspace Panel", badge: "CANVAS" };
    const nameUpper = selectedLayer.name.toUpperCase();
    if (isImageLayer) return { title: `IMAGE — ${nameUpper}`, badge: "IMAGE" };
    if (isTextLayer) return { title: `TEXT — ${nameUpper}`, badge: "TEXT" };
    if (isFrameLayer) return { title: `FRAME — ${nameUpper}`, badge: "ARTBOARD" };
    if (selectedLayer.type === "circle") return { title: `CIRCLE — ${nameUpper}`, badge: "CIRCLE" };
    return { title: `SHAPE — ${nameUpper}`, badge: "RECTANGLE" };
  };

  const headerDetails = getHeaderDetails();

  // If collapsed manually, show a floating "<" circular button to expand again
  if (isCollapsed && selectedLayer) {
    return (
      <div className="absolute right-4 top-4 z-30">
        <button
          id="expand-right-sidebar"
          onClick={onToggleCollapse}
          className="p-2.5 rounded-full bg-zinc-900/90 border border-zinc-800/80 hover:bg-zinc-900 text-zinc-300 hover:text-white transition cursor-pointer shadow-2xl backdrop-blur-md flex items-center justify-center"
          title="Expand Context Inspector"
        >
          <ChevronLeft size={16} />
        </button>
      </div>
    );
  }

  // Sidebar Header
  const renderHeader = () => (
    <div id="inspector-header" className="p-4 shrink-0 flex items-center justify-between bg-zinc-950/40 border-b border-zinc-800/60">
      <div className="flex items-center gap-2 min-w-0">
        <Sliders size={14} className="text-zinc-400 shrink-0" />
        <span
          className="text-[10px] uppercase font-bold tracking-wider text-zinc-200 truncate max-w-[160px]"
          title={headerDetails.title}
        >
          {headerDetails.title}
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold uppercase">
          {headerDetails.badge}
        </span>
        <button
          id="collapse-right-sidebar"
          onClick={onToggleCollapse}
          className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
          title="Collapse Panel"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );

  // Floating tools pill when no element selected
  if (!selectedLayer && mode === "edit") {
    return (
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-25">
        <div
          id="properties-sidebar-tools-only-pill"
          className="bg-zinc-900/90 border border-zinc-800/80 p-1.5 rounded-full shadow-2xl backdrop-blur-md flex flex-col items-center gap-2"
        >
          <button
            onClick={() => setToolsExpanded(!toolsExpanded)}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition cursor-pointer"
            title={toolsExpanded ? "Collapse Tools" : "Expand Tools"}
          >
            {toolsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {toolsExpanded && (
            <div className="flex flex-col gap-1.5 animate-fadeIn relative">
              {tools.map((t) => {
                const Icon = t.icon;
                const isActive = activeTool === t.id;
                return (
                  <button
                    key={t.id}
                    id={`sidebar-tool-btn-${t.id}`}
                    onClick={() => {
                      setActiveTool(t.id as any);
                      setShowThemesFlyout(false);
                    }}
                    className={`p-2.5 rounded-full transition-all flex items-center justify-center cursor-pointer ${
                      isActive
                        ? "bg-zinc-950 text-zinc-100 shadow-xl scale-105 border border-zinc-700"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                    }`}
                    title={t.name}
                  >
                    <Icon size={15} />
                  </button>
                );
              })}

              <div className="h-[1px] bg-zinc-800 my-1 w-6 self-center" />

              <button
                id="sidebar-theme-selector-btn"
                onClick={() => setShowThemesFlyout(!showThemesFlyout)}
                className={`p-2.5 rounded-full transition-all flex items-center justify-center cursor-pointer relative ${
                  showThemesFlyout
                    ? "bg-pink-600 text-white shadow-xl scale-105"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                }`}
                title="Design System & Themes"
              >
                <Palette size={15} />
              </button>

              {showThemesFlyout && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowThemesFlyout(false)}></div>
                  <div className="absolute right-full mr-3.5 bottom-0 w-64 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 max-h-[350px] overflow-y-auto">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-2 py-1.5 border-b border-zinc-800 mb-1 font-mono">
                      Design System Themes
                    </p>
                    {onSyncFromLayout && (
                      <div className="px-1 py-1 border-b border-zinc-800 mb-2">
                        <button
                          onClick={() => {
                            onSyncFromLayout();
                            setShowThemesFlyout(false);
                          }}
                          className="w-full bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white py-1.5 px-3 rounded-xl text-[9px] font-bold flex items-center justify-center gap-1.5 transition-all shadow cursor-pointer uppercase tracking-wider font-mono"
                          title="Extract tokens & update Design Sheet dynamically from active canvas layouts"
                        >
                          <RefreshCw size={10} className="animate-pulse" />
                          <span>Sync From Layouts</span>
                        </button>
                      </div>
                    )}
                    <div className="space-y-1">
                      {STYLE_PRESETS.map((preset) => {
                        const isActive = preset.id === activePreset.id;
                        return (
                          <div
                            key={preset.id}
                            className={`w-full rounded-xl px-2 py-1.5 transition-all flex items-center justify-between group/item ${
                              isActive
                                ? "bg-slate-800 text-white"
                                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                            }`}
                          >
                            <button
                              onClick={() => {
                                onSelectPreset(preset);
                                setShowThemesFlyout(false);
                              }}
                              className="flex-1 text-left flex items-center gap-2 cursor-pointer min-w-0"
                            >
                              <div className="flex -space-x-1 shrink-0">
                                <span className="w-2.5 h-2.5 rounded-full border border-slate-950" style={{ backgroundColor: preset.primary }} />
                                <span className="w-2.5 h-2.5 rounded-full border border-slate-950" style={{ backgroundColor: preset.secondary }} />
                                <span className="w-2.5 h-2.5 rounded-full border border-slate-950" style={{ backgroundColor: preset.background }} />
                              </div>
                              <span className="text-xs font-semibold truncate ml-1">{preset.name}</span>
                            </button>

                            <button
                              onClick={() => {
                                onDropStyleGuide(preset);
                                setShowThemesFlyout(false);
                              }}
                              className="px-2 py-0.5 rounded bg-slate-950/40 opacity-0 group-hover/item:opacity-100 hover:bg-slate-950 text-[9px] text-slate-300 hover:text-white font-mono cursor-pointer transition-all border border-slate-800 shrink-0"
                              title="Add Style Guide Artboard"
                            >
                              + Guide
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!selectedLayer) return null;

  return (
    <div
      id="properties-sidebar"
      className="w-80 bg-zinc-900 border-l border-zinc-800 flex flex-col h-full select-none shrink-0 text-xs text-slate-200 overflow-y-auto transition-all duration-300"
    >
      {/* Dynamic Header */}
      {renderHeader()}

      {isStyleGuideLayer && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-3 flex items-start gap-2.5">
          <Lock size={14} className="text-amber-500 shrink-0 mt-0.5 animate-pulse" />
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block">
              Read-Only System Token
            </span>
            <p className="text-[9px] text-amber-500/80 leading-relaxed">
              This element belongs to the dynamic design system or style guide. Editing is locked to preserve layout and token consistency.
            </p>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. IMAGE CONTEXT-SPECIFIC TOOLS */}
      {/* ==================================================================== */}
      {isImageLayer && (
        <div id="inspector-image-studio" className="p-4 border-b border-slate-800/60 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <ImageIcon size={14} />
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-300">
              Image Studio & Media Tools
            </span>
          </div>

          {/* Custom Image URL or Upload */}
          <div className="space-y-1.5 bg-slate-950/50 p-2.5 rounded-xl border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <label className="text-[10px] text-slate-400 font-medium">Image Source URL</label>
              {selectedLayer.imageUrl && (
                <button
                  id="clear-image-url-btn"
                  onClick={() => onUpdateLayer(selectedLayer.id, { imageUrl: undefined })}
                  className="text-[9px] font-semibold text-red-400 hover:underline cursor-pointer"
                >
                  Remove Image
                </button>
              )}
            </div>
            <input
              id="layer-image-url-input"
              type="text"
              value={selectedLayer.imageUrl || ""}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { imageUrl: e.target.value || undefined })}
              placeholder="Paste custom image URL..."
              className="bg-slate-900 text-slate-200 text-[10px] px-2.5 py-1.5 rounded-lg w-full outline-none border border-zinc-800 font-mono focus:border-emerald-500"
            />
          </div>

          {/* Quick Unsplash Stock Swap Gallery */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-medium block">
              Unsplash Quick Swap Presets
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { name: "Workspace", url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500&auto=format&fit=crop&q=80" },
                { name: "User Avatar", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80" },
                { name: "Abstract", url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500&auto=format&fit=crop&q=80" },
                { name: "Stats UI", url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&auto=format&fit=crop&q=80" },
                { name: "Cyberpunk", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80" },
                { name: "Coastal", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=80" },
                { name: "Interior", url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=500&auto=format&fit=crop&q=80" },
                { name: "Tech Device", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500&auto=format&fit=crop&q=80" },
              ].map((stock, i) => (
                <button
                  key={i}
                  id={`image-stock-btn-${i}`}
                  onClick={() => onUpdateLayer(selectedLayer.id, { imageUrl: stock.url })}
                  className={`h-11 rounded-lg bg-slate-950 overflow-hidden hover:ring-2 hover:ring-emerald-400 transition cursor-pointer relative group shrink-0 border border-zinc-800 ${
                    selectedLayer.imageUrl === stock.url ? "ring-2 ring-emerald-500" : ""
                  }`}
                  title={stock.name}
                >
                  <img
                    src={stock.url}
                    alt={stock.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <span className="text-[7px] text-white font-bold uppercase tracking-wider">{stock.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio Lock & Auto Resize */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-medium block">
              Aspect Ratio Presets
            </span>
            <div className="grid grid-cols-4 gap-1">
              {[
                { label: "1:1 Sq", ratio: 1 },
                { label: "16:9 Wide", ratio: 9 / 16 },
                { label: "4:3 Card", ratio: 3 / 4 },
                { label: "9:16 Tall", ratio: 16 / 9 },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const newHeight = Math.round(selectedLayer.width * item.ratio);
                    onUpdateLayer(selectedLayer.id, { height: newHeight });
                  }}
                  className="px-2 py-1.5 rounded-md bg-slate-950 hover:bg-slate-800 text-[9px] font-mono font-semibold text-zinc-300 hover:text-white border border-zinc-800 cursor-pointer transition text-center"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Background Tint Overlay */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium">Background Card Fill</label>
            <div className="flex items-center gap-2">
              <input
                id="image-layer-fill"
                type="color"
                value={selectedLayer.fill.startsWith("#") ? selectedLayer.fill : "#111827"}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="w-7 h-7 rounded border-none cursor-pointer bg-transparent shrink-0"
              />
              <input
                id="image-layer-fill-hex"
                type="text"
                value={selectedLayer.fill.toUpperCase()}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="bg-slate-950 text-slate-200 text-xs px-2 py-1.5 rounded-lg w-full font-mono outline-none border border-zinc-800 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Corner Rounding Slider */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[10px] text-slate-400">Corner Radius</label>
              <span className="text-slate-400 text-[10px] font-mono">{selectedLayer.borderRadius || 0}px</span>
            </div>
            <input
              id="image-border-radius"
              type="range"
              min="0"
              max="50"
              value={selectedLayer.borderRadius || 0}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { borderRadius: Number(e.target.value) })}
              className="w-full accent-emerald-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      )}

      {isTextLayer && (() => {
        const isStyleGuideLayer = Boolean(
          selectedLayer && (
            selectedLayer.id.startsWith("style-guide-") ||
            selectedLayer.id.startsWith("sg-") ||
            (selectedLayer.parentId && (
              selectedLayer.parentId.startsWith("style-guide-") ||
              selectedLayer.parentId.startsWith("sg-")
            ))
          )
        );

        return (
          <div id="inspector-text-studio" className="p-4 border-b border-slate-800/60 space-y-4">
            <div className="flex items-center gap-2 text-sky-400">
              <Type size={14} />
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-300">
                Typography & Content Studio
              </span>
            </div>

            {/* Text Content Area */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-slate-400 font-medium">Text Content</label>
                {isStyleGuideLayer && (
                  <span className="text-[9px] text-yellow-500 font-bold flex items-center gap-1 font-mono uppercase">
                    🔒 Locked Token
                  </span>
                )}
              </div>
              <textarea
                id="layer-text-textarea"
                rows={3}
                value={selectedLayer.text || ""}
                onChange={(e) => {
                  if (isStyleGuideLayer) return;
                  onUpdateLayer(selectedLayer.id, { text: e.target.value });
                }}
                readOnly={isStyleGuideLayer}
                className={`w-full px-3 py-2 rounded-xl text-xs outline-none border resize-none leading-relaxed transition-all ${
                  isStyleGuideLayer
                    ? "bg-slate-900/50 text-slate-400 border-yellow-500/20 cursor-not-allowed opacity-80"
                    : "bg-slate-950 text-slate-100 border-zinc-800 focus:border-sky-500"
                }`}
                placeholder="Enter text..."
              />
              {isStyleGuideLayer && (
                <span className="text-[9px] text-yellow-500/80 font-medium leading-normal block mt-1">
                  This label is managed automatically by the active design system and cannot be modified.
                </span>
              )}
            </div>

          {/* Quick Font Size Pills */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-medium block">
              Quick Font Sizes
            </span>
            <div className="grid grid-cols-6 gap-1">
              {[
                { label: "10", size: 10 },
                { label: "12", size: 12 },
                { label: "14", size: 14 },
                { label: "18", size: 18 },
                { label: "24", size: 24 },
                { label: "36", size: 36 },
              ].map((p, i) => (
                <button
                  key={i}
                  onClick={() => onUpdateLayer(selectedLayer.id, { fontSize: p.size })}
                  className={`py-1 rounded-md text-[10px] font-mono font-bold cursor-pointer transition border ${
                    selectedLayer.fontSize === p.size
                      ? "bg-sky-500/20 text-sky-300 border-sky-500/50"
                      : "bg-slate-950 text-slate-400 border-zinc-800 hover:text-white"
                  }`}
                >
                  {p.label}px
                </button>
              ))}
            </div>
          </div>

          {/* Font Weight & Alignment */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                <Bold size={11} /> Weight
              </label>
              <select
                id="layer-font-weight"
                value={selectedLayer.fontWeight || "normal"}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, {
                    fontWeight: e.target.value as any,
                  })
                }
                className="w-full bg-slate-950 px-2 py-1.5 rounded-lg text-xs text-slate-200 outline-none border border-zinc-800 focus:border-sky-500"
              >
                <option value="normal">Regular</option>
                <option value="medium">Medium</option>
                <option value="semibold">Semibold</option>
                <option value="bold">Bold</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-medium block">Align</label>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-zinc-800">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => onUpdateLayer(selectedLayer.id, { textAlign: align })}
                    className={`flex-1 py-0.5 rounded flex justify-center cursor-pointer ${
                      selectedLayer.textAlign === align || (!selectedLayer.textAlign && align === "left")
                        ? "bg-slate-800 text-sky-400 font-bold"
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {align === "left" && <AlignLeft size={12} />}
                    {align === "center" && <AlignCenter size={12} />}
                    {align === "right" && <AlignRight size={12} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Text Color & Style Guide Swatches */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] text-slate-400 font-medium">Text Color</label>
              <div className="flex items-center gap-1.5">
                <input
                  id="layer-color-picker"
                  type="color"
                  value={selectedLayer.color?.startsWith("#") ? selectedLayer.color : "#FFFFFF"}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { color: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-none shrink-0"
                />
                <input
                  id="layer-color-hex"
                  type="text"
                  value={selectedLayer.color || "#000000"}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { color: e.target.value })}
                  className="bg-slate-950 text-slate-200 text-xs px-2 py-1 rounded-md w-24 font-mono outline-none border border-zinc-800 focus:border-sky-500"
                />
              </div>
            </div>

            {/* Theme Swatches */}
            <div className="flex items-center gap-1 pt-1">
              {[
                { label: "Primary", color: activePreset.primary },
                { label: "Secondary", color: activePreset.secondary },
                { label: "Background", color: activePreset.background },
                { label: "Tertiary", color: activePreset.tertiary },
                { label: "Dark", color: "#0F172A" },
                { label: "Light", color: "#FFFFFF" },
              ].map((swatch, i) => (
                <button
                  key={i}
                  onClick={() => onUpdateLayer(selectedLayer.id, { color: swatch.color })}
                  className="w-6 h-6 rounded-full border border-zinc-800 hover:scale-110 transition cursor-pointer shrink-0 shadow-sm"
                  style={{ backgroundColor: swatch.color }}
                  title={`${swatch.label}: ${swatch.color}`}
                />
              ))}
            </div>
          </div>

          {/* AI Copywriter */}
          <div id="ai-copywriter-section" className="bg-slate-950/60 p-3 rounded-xl border border-zinc-800 space-y-3 mt-3">
            <div className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-amber-400" />
              <h4 className="text-[10px] uppercase font-bold tracking-wider text-zinc-200">
                AI Copywriter
              </h4>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    id={`tone-btn-${t.id}`}
                    onClick={() => setSelectedTone(t.id)}
                    className={`px-2 py-0.5 rounded-md text-[9px] font-medium transition cursor-pointer ${
                      selectedTone === t.id
                        ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                        : "bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                id="ai-copy-suggest-btn"
                onClick={fetchCopySuggestions}
                disabled={isSuggesting}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-slate-200 font-bold text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition border border-zinc-700"
              >
                {isSuggesting ? (
                  <>
                    <Loader2 size={11} className="animate-spin text-amber-400" />
                    <span>Synthesizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={11} className="text-amber-400" />
                    <span>Synthesize Copy Variants</span>
                  </>
                )}
              </button>

              {aiSuggestions && (
                <div id="ai-copy-suggestions-results" className="space-y-1.5 pt-2 border-t border-zinc-800">
                  <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">
                    Click to apply:
                  </span>
                  <div className="space-y-1">
                    {aiSuggestions.suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        id={`copy-suggestion-${idx}`}
                        onClick={() => handleApplySuggestion(s)}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 p-2 rounded-lg text-[10px] text-slate-200 leading-relaxed hover:text-white transition border border-zinc-800/80 cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )})()}

      {/* ==================================================================== */}
      {/* 3. FRAME / ARTBOARD CONTEXT-SPECIFIC TOOLS */}
      {/* ==================================================================== */}
      {isFrameLayer && (
        <div id="inspector-frame-studio" className="p-4 border-b border-slate-800/60 space-y-4">
          <div className="flex items-center gap-2 text-purple-400">
            <Layout size={14} />
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-300">
              Artboard & Layout Tools
            </span>
          </div>

          {/* Frame Name */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 font-medium">Artboard Name</label>
            <input
              id="frame-name-input"
              type="text"
              value={selectedLayer.name}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { name: e.target.value })}
              className="bg-slate-950 text-slate-100 text-xs px-2.5 py-1.5 rounded-lg w-full outline-none border border-zinc-800 focus:border-purple-500 font-semibold"
            />
          </div>

          {/* Quick Resizing Device Presets */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-medium block">
              Device Target Presets
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "📱 Mobile (375x812)", w: 375, h: 812 },
                { label: "📟 Tablet (768x1024)", w: 768, h: 1024 },
                { label: "💻 Desktop (1440x900)", w: 1440, h: 900 },
                { label: "🖼️ Banner (800x400)", w: 800, h: 400 },
              ].map((p, i) => (
                <button
                  key={i}
                  onClick={() => onUpdateLayer(selectedLayer.id, { width: p.w, height: p.h })}
                  className="px-2 py-1.5 bg-slate-950 hover:bg-slate-800 rounded-lg text-[9px] font-mono text-zinc-300 hover:text-white border border-zinc-800 text-left transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Frame Canvas Fill */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium">Artboard Background Color</label>
            <div className="flex items-center gap-2">
              <input
                id="frame-layer-fill"
                type="color"
                value={selectedLayer.fill.startsWith("#") ? selectedLayer.fill : "#FFFFFF"}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="w-7 h-7 rounded border-none cursor-pointer bg-transparent shrink-0"
              />
              <input
                id="frame-layer-fill-hex"
                type="text"
                value={selectedLayer.fill.toUpperCase()}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="bg-slate-950 text-slate-200 text-xs px-2 py-1.5 rounded-lg w-full font-mono outline-none border border-zinc-800 focus:border-purple-500"
              />
            </div>

            {/* Theme Swatches */}
            <div className="flex items-center gap-1.5 pt-1">
              {[
                { label: "Light Canvas", color: "#FFFFFF" },
                { label: "Dark Canvas", color: "#0F172A" },
                { label: "Brand Primary", color: activePreset.primary },
                { label: "Brand Bg", color: activePreset.background },
                { label: "Card Soft", color: "#F8FAFC" },
              ].map((swatch, i) => (
                <button
                  key={i}
                  onClick={() => onUpdateLayer(selectedLayer.id, { fill: swatch.color })}
                  className="w-6 h-6 rounded-full border border-zinc-800 hover:scale-110 transition cursor-pointer shrink-0 shadow-sm"
                  style={{ backgroundColor: swatch.color }}
                  title={`${swatch.label}: ${swatch.color}`}
                />
              ))}
            </div>
          </div>

          {/* Frame Corner Rounding */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[10px] text-slate-400">Frame Corner Radius</label>
              <span className="text-slate-400 text-[10px] font-mono">{selectedLayer.borderRadius || 0}px</span>
            </div>
            <input
              id="frame-border-radius"
              type="range"
              min="0"
              max="40"
              value={selectedLayer.borderRadius || 0}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { borderRadius: Number(e.target.value) })}
              className="w-full accent-purple-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Add Style Guide Artboard */}
          <button
            onClick={() => onDropStyleGuide(activePreset)}
            className="w-full py-2 px-3 bg-purple-950/40 hover:bg-purple-900/60 text-purple-200 font-bold text-[10px] rounded-lg border border-purple-500/40 flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <Palette size={13} className="text-purple-400" />
            <span>Generate Theme Style Guide Artboard</span>
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. SHAPE CONTEXT-SPECIFIC TOOLS (RECT / CIRCLE) */}
      {/* ==================================================================== */}
      {isShapeLayer && (
        <div id="inspector-shape-studio" className="p-4 border-b border-slate-800/60 space-y-4">
          <div className="flex items-center gap-2 text-pink-400">
            {selectedLayer.type === "circle" ? <Circle size={14} /> : <Square size={14} />}
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-300">
              Vector Shape Inspector
            </span>
          </div>

          {/* Quick Shape Presets */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-medium block">Shape Quick Styles</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, {
                    fill: activePreset.primary,
                    borderRadius: 12,
                    stroke: undefined,
                  })
                }
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[9px] font-semibold text-zinc-300 rounded-lg border border-zinc-800 transition cursor-pointer text-left"
              >
                🎨 Primary Card
              </button>
              <button
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, {
                    fill: "#FFFFFF",
                    borderRadius: 999,
                    stroke: "#E2E8F0",
                    strokeWidth: 1,
                  })
                }
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[9px] font-semibold text-zinc-300 rounded-lg border border-zinc-800 transition cursor-pointer text-left"
              >
                💊 Pill Badge
              </button>
              <button
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, {
                    fill: "#0F172A",
                    borderRadius: 16,
                    stroke: "#1E293B",
                    strokeWidth: 1,
                  })
                }
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[9px] font-semibold text-zinc-300 rounded-lg border border-zinc-800 transition cursor-pointer text-left"
              >
                🌙 Dark UI Container
              </button>
              <button
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, {
                    fill: "transparent",
                    stroke: activePreset.primary,
                    strokeWidth: 2,
                    borderRadius: 8,
                  })
                }
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-[9px] font-semibold text-zinc-300 rounded-lg border border-zinc-800 transition cursor-pointer text-left"
              >
                🔲 Outline Box
              </button>
            </div>
          </div>

          {/* Shape Background Fill */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 font-medium">Background Fill</label>
            <div className="flex items-center gap-2">
              <input
                id="shape-layer-fill"
                type="color"
                value={selectedLayer.fill.startsWith("#") ? selectedLayer.fill : "#3B82F6"}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="w-7 h-7 rounded border-none cursor-pointer bg-transparent shrink-0"
              />
              <input
                id="shape-layer-fill-hex"
                type="text"
                value={selectedLayer.fill.toUpperCase()}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { fill: e.target.value })}
                className="bg-slate-950 text-slate-200 text-xs px-2 py-1.5 rounded-lg w-full font-mono outline-none border border-zinc-800 focus:border-pink-500"
              />
            </div>

            {/* Color Swatches */}
            <div className="grid grid-cols-8 gap-1 pt-1">
              {PRESET_COLORS.map((color, idx) => (
                <button
                  key={idx}
                  id={`preset-color-${idx}`}
                  onClick={() => onUpdateLayer(selectedLayer.id, { fill: color })}
                  className="h-5 rounded-md border-none hover:ring-2 hover:ring-pink-400 transition cursor-pointer"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Stroke / Border */}
          <div className="space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-[10px] text-slate-400 font-medium">Border / Stroke</label>
              <button
                id="toggle-stroke"
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, {
                    stroke: selectedLayer.stroke ? undefined : "#94A3B8",
                    strokeWidth: selectedLayer.strokeWidth ? undefined : 1,
                  })
                }
                className="text-[9px] font-semibold text-pink-400 hover:underline cursor-pointer"
              >
                {selectedLayer.stroke ? "Remove Border" : "+ Add Border"}
              </button>
            </div>

            {selectedLayer.stroke !== undefined && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    id="layer-stroke"
                    type="color"
                    value={selectedLayer.stroke.startsWith("#") ? selectedLayer.stroke : "#000000"}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { stroke: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-none shrink-0"
                  />
                  <input
                    id="layer-stroke-hex"
                    type="text"
                    value={selectedLayer.stroke}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { stroke: e.target.value })}
                    className="bg-slate-900 text-slate-200 text-[10px] px-2 py-1 rounded w-full font-mono outline-none border border-zinc-800"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-mono">Stroke Width ({selectedLayer.strokeWidth || 1}px)</span>
                  <input
                    id="layer-stroke-width"
                    type="number"
                    min={1}
                    max={10}
                    value={selectedLayer.strokeWidth || 1}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { strokeWidth: Number(e.target.value) })}
                    className="w-full bg-slate-900 px-2 py-1 rounded text-[11px] font-mono outline-none border border-zinc-800"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Corner Rounding for Rect */}
          {selectedLayer.type === "rect" && (
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-[10px] text-slate-400">Corner Radius</label>
                <span className="text-slate-400 text-[10px] font-mono">{selectedLayer.borderRadius || 0}px</span>
              </div>
              <input
                id="layer-border-radius"
                type="range"
                min="0"
                max="40"
                value={selectedLayer.borderRadius || 0}
                onChange={(e) => onUpdateLayer(selectedLayer.id, { borderRadius: Number(e.target.value) })}
                className="w-full accent-pink-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          )}

          {/* Opacity */}
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-[10px] text-slate-400">Opacity (%)</label>
              <span className="text-slate-400 text-[10px] font-mono">{Math.round((selectedLayer.opacity || 1) * 100)}%</span>
            </div>
            <input
              id="layer-opacity"
              type="range"
              min="0"
              max="100"
              value={Math.round((selectedLayer.opacity || 1) * 100)}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { opacity: Number(e.target.value) / 100 })}
              className="w-full accent-pink-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* COMMON CORE: QUICK ALIGNMENT */}
      {/* ==================================================================== */}
      <div className="p-4 border-b border-slate-800/60 space-y-2">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
          Quick Align
        </span>
        <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1.5 rounded-lg border border-zinc-800/80">
          <button
            id="align-left"
            onClick={() => onAlign("left")}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 flex justify-center cursor-pointer transition"
            title="Align Left"
          >
            <AlignLeft size={13} />
          </button>
          <button
            id="align-center"
            onClick={() => onAlign("center")}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 flex justify-center cursor-pointer transition"
            title="Align Horizontal Center"
          >
            <AlignCenter size={13} />
          </button>
          <button
            id="align-right"
            onClick={() => onAlign("right")}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 flex justify-center cursor-pointer transition"
            title="Align Right"
          >
            <AlignRight size={13} />
          </button>
          <button
            id="align-top"
            onClick={() => onAlign("top")}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 flex justify-center cursor-pointer transition"
            title="Align Top"
          >
            <ArrowUp size={13} />
          </button>
          <button
            id="align-bottom"
            onClick={() => onAlign("bottom")}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 flex justify-center cursor-pointer transition"
            title="Align Bottom"
          >
            <ArrowDown size={13} />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* COMMON CORE: DIMENSIONS & POSITION */}
      {/* ==================================================================== */}
      <div id="inspector-dimensions" className="p-4 border-b border-slate-800/60 space-y-3">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
          Dimensions & Position
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[9px] text-slate-400 font-mono uppercase">X Position</label>
            <input
              id="layer-x"
              type="number"
              value={Math.round(selectedLayer.x)}
              onChange={(e) => {
                if (isStyleGuideLayer) return;
                onUpdateLayer(selectedLayer.id, { x: Number(e.target.value) });
              }}
              readOnly={isStyleGuideLayer}
              className={`w-full px-2 py-1.5 rounded-md text-xs font-mono outline-none border transition-all ${
                isStyleGuideLayer
                  ? "bg-slate-900/50 text-slate-400 border-zinc-800/40 cursor-not-allowed"
                  : "bg-slate-950 text-slate-200 border-zinc-800 focus:border-zinc-500"
              }`}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] text-slate-400 font-mono uppercase">Y Position</label>
            <input
              id="layer-y"
              type="number"
              value={Math.round(selectedLayer.y)}
              onChange={(e) => {
                if (isStyleGuideLayer) return;
                onUpdateLayer(selectedLayer.id, { y: Number(e.target.value) });
              }}
              readOnly={isStyleGuideLayer}
              className={`w-full px-2 py-1.5 rounded-md text-xs font-mono outline-none border transition-all ${
                isStyleGuideLayer
                  ? "bg-slate-900/50 text-slate-400 border-zinc-800/40 cursor-not-allowed"
                  : "bg-slate-950 text-slate-200 border-zinc-800 focus:border-zinc-500"
              }`}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] text-slate-400 font-mono uppercase">Width (px)</label>
            <input
              id="layer-width"
              type="number"
              value={Math.round(selectedLayer.width)}
              onChange={(e) => {
                if (isStyleGuideLayer) return;
                onUpdateLayer(selectedLayer.id, { width: Math.max(1, Number(e.target.value)) });
              }}
              readOnly={isStyleGuideLayer}
              className={`w-full px-2 py-1.5 rounded-md text-xs font-mono outline-none border transition-all ${
                isStyleGuideLayer
                  ? "bg-slate-900/50 text-slate-400 border-zinc-800/40 cursor-not-allowed"
                  : "bg-slate-950 text-slate-200 border-zinc-800 focus:border-zinc-500"
              }`}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] text-slate-400 font-mono uppercase">Height (px)</label>
            <input
              id="layer-height"
              type="number"
              value={Math.round(selectedLayer.height)}
              onChange={(e) => {
                if (isStyleGuideLayer) return;
                onUpdateLayer(selectedLayer.id, { height: Math.max(1, Number(e.target.value)) });
              }}
              readOnly={isStyleGuideLayer}
              className={`w-full px-2 py-1.5 rounded-md text-xs font-mono outline-none border transition-all ${
                isStyleGuideLayer
                  ? "bg-slate-900/50 text-slate-400 border-zinc-800/40 cursor-not-allowed"
                  : "bg-slate-950 text-slate-200 border-zinc-800 focus:border-zinc-500"
              }`}
            />
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* COLLAPSIBLE VECTOR TOOL BELT AT BOTTOM */}
      {/* ==================================================================== */}
      {mode === "edit" && (
        <div id="inspector-tools-section" className="p-4 border-b border-slate-800/60 space-y-2 bg-slate-950/20">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Vector Tool Belt
            </span>
            <button
              onClick={() => setToolsExpanded(!toolsExpanded)}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title={toolsExpanded ? "Collapse Tools" : "Expand Tools"}
            >
              {toolsExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          {toolsExpanded && (
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1.5 rounded-lg border border-zinc-800">
              {tools.map((t) => {
                const Icon = t.icon;
                const isActive = activeTool === t.id;
                return (
                  <button
                    key={t.id}
                    id={`sidebar-expanded-tool-btn-${t.id}`}
                    onClick={() => setActiveTool(t.id as any)}
                    className={`p-2 rounded-md transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      isActive
                        ? "bg-slate-800 text-white shadow-md font-bold border border-slate-700"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                    }`}
                    title={t.name}
                  >
                    <Icon size={14} />
                    <span className="text-[8px] uppercase tracking-wide">
                      {t.id}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* DELETE ELEMENT ACTION */}
      {/* ==================================================================== */}
      <div id="delete-selected-layer-action" className="p-4 mt-auto">
        <button
          id="inspector-delete-btn"
          onClick={() => onDeleteLayer(selectedLayer.id)}
          className="w-full bg-red-950/30 hover:bg-red-900/50 text-red-300 hover:text-red-100 font-bold py-2 rounded-xl text-xs cursor-pointer transition flex items-center justify-center gap-1.5 border border-red-800/40"
        >
          <Trash2 size={13} className="text-red-400" />
          <span>Delete Element ({selectedLayer.name})</span>
        </button>
      </div>
    </div>
  );
}
