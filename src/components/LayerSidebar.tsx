import React, { useState } from "react";
import {
  Layers, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Trash2,
  Layout, Square, Circle, Type, Image, Loader2, Grid, Paintbrush,
} from "lucide-react";
import { VectorLayer } from "../types";

interface LayerSidebarProps {
  layers: VectorLayer[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  onUpdateLayer: (id: string, updates: Partial<VectorLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onReorderLayer: (id: string, direction: "up" | "down") => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function LayerSidebar({
  layers, selectedId, setSelectedId, onUpdateLayer, onDeleteLayer, onReorderLayer,
  isCollapsed, onToggleCollapse,
}: LayerSidebarProps) {
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [tempName, setTempName] = useState("");
  const [expandedFrames, setExpandedFrames] = useState<Record<string, boolean>>({});

  const toggleFrame = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedFrames((prev) => ({ ...prev, [id]: prev[id] === false ? true : false }));
  };

  const handleRenameSubmit = (id: string) => {
    if (tempName.trim()) onUpdateLayer(id, { name: tempName.trim() });
    setEditingLayerId(null);
  };

  const startRename = (layer: VectorLayer) => {
    setEditingLayerId(layer.id);
    setTempName(layer.name);
  };

  const getLayerIcon = (type: string) => {
    switch (type) {
      case "frame": return <Layout size={13} className="text-violet-400" />;
      case "rect": return <Square size={13} className="text-blue-400" />;
      case "circle": return <Circle size={13} className="text-pink-400" />;
      case "text": return <Type size={13} className="text-amber-400" />;
      default: return <Layers size={13} className="text-slate-400" />;
    }
  };

  const renderLayerNode = (layer: VectorLayer, isChild = false): React.ReactNode => {
    const isSelected = selectedId === layer.id;
    const isEditing = editingLayerId === layer.id;
    const isFrame = layer.type === "frame";
    const expanded = isFrame && expandedFrames[layer.id] !== false;
    const children = isFrame ? layers.filter((l) => l.parentId === layer.id) : [];
    const hasChildren = children.length > 0;

    return (
      <div key={layer.id} className="space-y-0.5">
        <div
          className={`group flex items-center justify-between px-2 py-[5px] rounded-md text-[11px] font-medium transition-all duration-150 cursor-pointer select-none relative ${
            isSelected
              ? "bg-purple-950/40 text-purple-200 border border-purple-500/30"
              : "bg-transparent border border-transparent text-zinc-300 hover:bg-zinc-800/50 hover:text-zinc-100"
          }`}
          onClick={() => setSelectedId(layer.id)}
        >
          {isSelected && <div className="absolute left-0 top-1 bottom-1 w-[2.5px] bg-purple-400 rounded-r" />}

          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {isFrame ? (
              <button onClick={(e) => toggleFrame(layer.id, e)}
                className="p-0.5 rounded hover:bg-zinc-800/60 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0 cursor-pointer">
                {expanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
              </button>
            ) : isChild ? (
              <div className="w-3 h-3 shrink-0 flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-zinc-700 group-hover:bg-zinc-500 transition-colors" />
              </div>
            ) : <div className="w-3 h-3 shrink-0" />}

            <div className="shrink-0">
              {layer.imageUrl ? <Image size={11} className="text-teal-400" /> : getLayerIcon(layer.type)}
            </div>

            {isEditing ? (
              <input type="text" value={tempName} onChange={(e) => setTempName(e.target.value)}
                onBlur={() => handleRenameSubmit(layer.id)}
                onKeyDown={(e) => { if (e.key === "Enter") handleRenameSubmit(layer.id); if (e.key === "Escape") setEditingLayerId(null); }}
                className="bg-zinc-950 text-white text-[10px] px-1 py-0.5 rounded outline-none border border-zinc-700 w-full font-sans"
                autoFocus onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className={`truncate select-none font-medium text-[11px] ${isSelected ? "text-purple-200 font-semibold" : "text-zinc-300"}`}
                onDoubleClick={(e) => { e.stopPropagation(); startRename(layer); }}>
                {layer.name}
                {isFrame && hasChildren && <span className="text-[9px] text-zinc-600 ml-1 font-mono font-normal">({children.length})</span>}
              </span>
            )}
          </div>

          <div className="hidden group-hover:flex items-center gap-0.5 shrink-0 ml-1">
            <button onClick={(e) => { e.stopPropagation(); onReorderLayer(layer.id, "up"); }}
              className="p-0.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-zinc-300 transition-colors" title="Bring Forward">
              <ChevronUp size={10} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onReorderLayer(layer.id, "down"); }}
              className="p-0.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-zinc-300 transition-colors" title="Send Backward">
              <ChevronDown size={10} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDeleteLayer(layer.id); }}
              className="p-0.5 hover:bg-red-950/80 rounded text-zinc-500 hover:text-red-400 transition-colors" title="Delete Layer">
              <Trash2 size={10} />
            </button>
          </div>
        </div>

        {isFrame && expanded && hasChildren && (
          <div className="pl-3 ml-2 border-l border-zinc-800/40 space-y-0.5 mt-0.5">
            {children.slice().reverse().map((child) => renderLayerNode(child, true))}
          </div>
        )}
      </div>
    );
  };

  // Inline dropdown panel (shows below hamburger menu)
  if (!isCollapsed) {
    return (
      <div className="absolute left-3 top-12 z-40 w-72 max-h-[calc(100vh-180px)] bg-[#141420] border border-zinc-800 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2">
            <Layers size={14} className="text-purple-400" />
            <span className="text-[11px] font-bold text-zinc-200 tracking-wide uppercase">Layers ({layers.length})</span>
          </div>
          <button onClick={onToggleCollapse} className="p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition cursor-pointer" title="Close">
            <ChevronLeft size={13} />
          </button>
        </div>

        {/* Layer Tree */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {layers.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <Layers className="mx-auto text-zinc-700" size={24} />
              <h3 className="text-[11px] font-medium text-zinc-500">No layers created</h3>
              <p className="text-[10px] text-zinc-600">Use toolbar tools to draw on canvas.</p>
            </div>
          ) : (
            layers
              .filter((l) => !l.parentId || !layers.some((p) => p.id === l.parentId))
              .slice().reverse()
              .map((layer) => renderLayerNode(layer))
          )}
        </div>
      </div>
    );
  }

  // Collapsed: small button
  return (
    <div className="absolute left-3 top-12 z-40">
      <button id="expand-left-sidebar" onClick={onToggleCollapse}
        className="p-2 rounded-full bg-[#141420]/95 border border-zinc-800 hover:bg-zinc-800 text-purple-400 hover:text-white transition cursor-pointer shadow-xl backdrop-blur-md flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold"
        title="Show Layers">
        <Layers size={13} /><span>Layers ({layers.length})</span><ChevronRight size={12} />
      </button>
    </div>
  );
}
