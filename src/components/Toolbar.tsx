import { useState } from "react";
import {
  MousePointer,
  Square,
  Circle,
  Type,
  Hand,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Code,
  Trash2,
  Sparkles,
  Layout,
  Eye,
  Play,
  Edit2,
  Layers,
  Palette,
  ChevronDown,
  Home,
  Save,
  Menu,
  X,
} from "lucide-react";
import { ToolMode, Viewport } from "../types";
import { StylePreset, STYLE_PRESETS } from "../utils/stylePresets";

interface ToolbarProps {
  activeTool: ToolMode;
  setActiveTool: (tool: ToolMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  viewport: Viewport;
  setViewport: (viewport: Viewport | ((prev: Viewport) => Viewport)) => void;
  onClearAll: () => void;
  onOpenExport: () => void;
  onOpenSpec: () => void;
  mode: "view" | "edit";
  setMode: (mode: "view" | "edit") => void;
  activePreset: StylePreset;
  setActivePreset: (preset: StylePreset) => void;
  onDropStyleGuide: (preset: StylePreset) => void;
  onGoHome: () => void;
  onSave: () => void;
  onToggleLayers?: () => void;
  layersCount?: number;
  projectTitle: string;
  onTitleChange: (title: string) => void;
}

export default function Toolbar({
  activeTool,
  setActiveTool,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  viewport,
  setViewport,
  onClearAll,
  onOpenExport,
  onOpenSpec,
  mode,
  setMode,
  activePreset,
  setActivePreset,
  onDropStyleGuide,
  onGoHome,
  onSave,
  onToggleLayers,
  layersCount = 0,
  projectTitle,
  onTitleChange,
}: ToolbarProps) {
  const [isPresetOpen, setIsPresetOpen] = useState(false);
  const [isModeOpen, setIsModeOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tools = [
    { id: "select", name: "Select (V)", icon: MousePointer },
    { id: "frame", name: "Frame (F)", icon: Layout },
    { id: "rect", name: "Rectangle (R)", icon: Square },
    { id: "circle", name: "Circle (O)", icon: Circle },
    { id: "text", name: "Text (T)", icon: Type },
    { id: "pan", name: "Hand / Pan (H)", icon: Hand },
  ] as const;

  return (
    <div
      id="top-toolbar"
      className="absolute top-0 left-0 right-0 h-14 bg-transparent flex items-center justify-between px-4 text-zinc-200 select-none z-40 pointer-events-none"
    >
      {/* Top Left Toolbar with Menu and Title */}
      <div className="flex items-center gap-2 mt-4 pointer-events-auto relative" id="main-menu-container">
        {/* 3 Horizontal Lines Menu Button */}
        <button
          id="main-menu-trigger"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-800 text-slate-100 transition-all cursor-pointer shadow-lg backdrop-blur-md outline-none focus:outline-none active:scale-95"
          title="Menu"
        >
          {isMenuOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        {/* Editable Project Title */}
        <input
          type="text"
          value={projectTitle}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled Design"
          className="bg-zinc-900/80 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-100 placeholder:text-zinc-500 outline-none focus:border-purple-500/60 focus:bg-zinc-800/90 transition-all w-56 shadow-lg backdrop-blur-md cursor-text"
        />

        {/* 3 Horizontal Lines Menu Dropdown */}
        {isMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)}></div>
            <div className="absolute top-full left-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 space-y-1 animate-fade-in">
              <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Workspace Menu
              </div>

              {/* Show Layers under 3 lines menu */}
              <button
                onClick={() => {
                  if (onToggleLayers) onToggleLayers();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-zinc-800 transition flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Layers size={15} className="text-purple-400" />
                  <span>Layers Panel</span>
                </div>
                <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded-full font-mono">
                  {layersCount}
                </span>
              </button>

              {/* Back to Projects */}
              <button
                onClick={() => {
                  onGoHome();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-zinc-800 transition flex items-center gap-2 cursor-pointer"
              >
                <Home size={15} className="text-blue-400" />
                <span>Back to Projects</span>
              </button>

              {/* Export Code */}
              <button
                onClick={() => {
                  onOpenExport();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-zinc-800 transition flex items-center gap-2 cursor-pointer"
              >
                <Code size={15} className="text-emerald-400" />
                <span>Export Code</span>
              </button>

              {/* Save Project */}
              <button
                onClick={() => {
                  onSave();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-zinc-800 transition flex items-center gap-2 cursor-pointer"
              >
                <Save size={15} className="text-amber-400" />
                <span>Save Project</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Floating Center Toolbar Pills */}
      <div className="relative mt-4 pointer-events-auto flex justify-center" id="mode-dropdown-container">
        
        {/* Mode Selector */}
        <button
          id="mode-dropdown-trigger"
          onClick={() => setIsModeOpen(!isModeOpen)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-slate-100 transition-all cursor-pointer shadow-lg backdrop-blur-md outline-none focus:outline-none focus:ring-0 focus:border-zinc-700"
        >
          {mode === "edit" && <Edit2 size={13} className="text-zinc-400" />}
          {mode === "view" && <Eye size={13} className="text-emerald-400" />}
          <span className="capitalize">{mode} Mode</span>
          <ChevronDown size={11} className="text-slate-400" />
        </button>

        {isModeOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsModeOpen(false)}></div>
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 w-48 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-1.5 z-50">
              {[
                { id: "edit", label: "Edit Mode", icon: Edit2, desc: "Draw, scale, style", color: "text-zinc-400" },
                { id: "view", label: "View Mode", icon: Eye, desc: "Preview without controls", color: "text-emerald-400" },
              ].map((item) => {
                const IconComponent = item.icon;
                const isSelected = mode === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setMode(item.id as any);
                      setIsModeOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-start gap-2.5 cursor-pointer outline-none focus:outline-none ${
                      isSelected
                        ? "bg-zinc-800 text-white font-bold"
                        : "text-slate-400 hover:text-white hover:bg-zinc-800/40"
                    }`}
                  >
                    <IconComponent size={14} className={`mt-0.5 ${item.color}`} />
                    <div className="flex flex-col">
                      <span className="font-bold">{item.label}</span>
                      <span className="text-[9px] text-slate-500 font-normal leading-none mt-0.5">{item.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Top Right Actions: Export Code and Save side-by-side */}
      <div className="flex items-center gap-2 mt-4 pointer-events-auto" id="top-right-actions">
        <button
          id="top-export-code-btn"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg active:scale-95"
          title="Export Code"
        >
          <Code size={13} />
          <span>Export Code</span>
        </button>

        <button
          id="top-save-btn"
          onClick={onSave}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-slate-100 transition-all cursor-pointer shadow-lg backdrop-blur-md outline-none focus:outline-none active:scale-95"
          title="Save Project"
        >
          <Save size={13} className="text-zinc-400" />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
}
