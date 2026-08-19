import React, { useState } from "react";
import { StylePreset } from "../utils/stylePresets";
import { X, Check, RefreshCw, Palette, Type, Sliders, Play, Edit } from "lucide-react";

interface DesignSystemSpecProps {
  isOpen?: boolean;
  onClose?: () => void;
  activePreset: StylePreset;
  onUpdatePreset: (updated: StylePreset) => void;
  onDropStyleGuide?: (preset: StylePreset) => void;
  inline?: boolean;
  onSyncFromLayout?: () => void;
}

export default function DesignSystemSpec({
  isOpen = false,
  onClose = () => {},
  activePreset,
  onUpdatePreset,
  onDropStyleGuide = () => {},
  inline = false,
  onSyncFromLayout,
}: DesignSystemSpecProps) {
  const [editingColor, setEditingColor] = useState<"primary" | "secondary" | "tertiary" | "neutral" | null>(null);
  const [hexInput, setHexInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const fontOptions = [
    { name: "Georgia Elegant Serif", value: "Georgia, serif" },
    { name: "Modern Sans-Serif", value: "system-ui, sans-serif" },
    { name: "Tech Monospace", value: "monospace" },
    { name: "Plus Jakarta Sans", value: "'Plus Jakarta Sans', sans-serif" },
  ];

  // Quick light/dark helper
  function adjustBrightness(hex: string, percent: number): string {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);

    R = Math.max(0, Math.min(255, R + percent));
    G = Math.max(0, Math.min(255, G + percent));
    B = Math.max(0, Math.min(255, B + percent));

    const rHex = R.toString(16).padStart(2, "0");
    const gHex = G.toString(16).padStart(2, "0");
    const bHex = B.toString(16).padStart(2, "0");

    return `#${rHex}${gHex}${bHex}`;
  }

  // Generate mock shades based on a base color (for visual preview)
  const generateMockShades = (hex: string): string[] => {
    return [
      hex,
      adjustBrightness(hex, 15),
      adjustBrightness(hex, 30),
      adjustBrightness(hex, 45),
      adjustBrightness(hex, 60),
      adjustBrightness(hex, -15),
      adjustBrightness(hex, -30),
      adjustBrightness(hex, -45),
      adjustBrightness(hex, -60),
    ].slice(0, 9);
  };

  const handleColorClick = (role: "primary" | "secondary" | "tertiary" | "neutral", currentVal: string) => {
    setEditingColor(role);
    setHexInput(currentVal);
    setValidationError(null);
  };

  const handleColorSubmit = () => {
    if (/^#[0-9A-F]{6}$/i.test(hexInput)) {
      const updated = { ...activePreset };
      updated[editingColor!] = hexInput;
      
      const newShades = generateMockShades(hexInput);
      if (editingColor === "primary") updated.primaryShades = newShades;
      if (editingColor === "secondary") updated.secondaryShades = newShades;
      if (editingColor === "tertiary") updated.tertiaryShades = newShades;
      if (editingColor === "neutral") updated.neutralShades = newShades;

      onUpdatePreset(updated);
      setEditingColor(null);
      setValidationError(null);
    } else {
      setValidationError("Invalid HEX: Must be a 6-character code starting with # (e.g. #2C2520)");
    }
  };

  const handleFontChange = (value: string) => {
    const updated = { ...activePreset, fontFamily: value };
    onUpdatePreset(updated);
  };

  if (inline) {
    const getLuminance = (hex: string): number => {
      let cleanHex = hex.trim();
      if (cleanHex.startsWith("#")) {
        cleanHex = cleanHex.slice(1);
      }
      if (cleanHex.length === 3) {
        cleanHex = cleanHex.split("").map(c => c + c).join("");
      }
      const r = parseInt(cleanHex.slice(0, 2), 16);
      const g = parseInt(cleanHex.slice(2, 4), 16);
      const b = parseInt(cleanHex.slice(4, 6), 16);
      if (isNaN(r) || isNaN(g) || isNaN(b)) return 1; // default to light
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    };

    const isLightBg = getLuminance(activePreset.background) > 0.5;
    const textCol = isLightBg ? "#1F2937" : "#F9FAFB";
    const labelCol = isLightBg ? "#4B5563" : "#9CA3AF";
    const cardBg = isLightBg ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.06)";
    
    return (
      <div 
        id="design-system-spec-inline"
        className="w-full h-full overflow-hidden flex flex-col p-4 select-none relative"
        onMouseDown={(e) => {
          // If the user clicked on an interactive control, stop propagation so they can interact with it.
          // Otherwise, do NOT stop propagation so they can select and drag the parent frame!
          const target = e.target as HTMLElement;
          const isInteractive = 
            target.tagName === "INPUT" || 
            target.tagName === "SELECT" || 
            target.tagName === "BUTTON" || 
            target.tagName === "TEXTAREA" ||
            target.closest("button") ||
            target.closest("select") ||
            target.closest("input") ||
            target.closest(".interactive-spec-control");

          if (isInteractive) {
            e.stopPropagation();
          }
        }}
        style={{ 
          backgroundColor: activePreset.background,
          borderRadius: "20px",
          border: isLightBg ? "1px solid rgba(0,0,0,0.08)" : "1px solid rgba(255,255,255,0.1)"
        }}
      >
        {/* Integrated Clean Spec Header */}
        <div 
          className="flex items-center justify-between pb-2.5 mb-3.5 border-b shrink-0"
          style={{ borderColor: isLightBg ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: activePreset.primary }} />
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-widest leading-none" style={{ fontFamily: activePreset.fontFamily, color: textCol }}>
                {activePreset.name} Specification
              </h2>
              <p className="text-[8px] opacity-50 mt-0.5" style={{ color: textCol }}>
                Interactive Spec Editor & Component Anatomy
              </p>
            </div>
          </div>

          {/* Quick inline controls styled seamlessly with the preset background */}
          <div className="flex items-center gap-2.5">
            {onSyncFromLayout && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSyncFromLayout();
                }}
                className="interactive-spec-control flex items-center gap-1 px-2 py-0.5 rounded bg-pink-600 hover:bg-pink-500 text-[8px] font-bold text-white transition-all cursor-pointer shadow-sm"
                title="Sync Design System & Reference Sheet directly from Canvas active Layouts"
              >
                <RefreshCw size={8} />
                <span>Sync Layouts</span>
              </button>
            )}
            {/* Font Control */}
            <div className="flex items-center gap-1 text-[8px] font-semibold opacity-70" style={{ color: textCol }}>
              <span>Font:</span>
              <select
                value={activePreset.fontFamily}
                onChange={(e) => handleFontChange(e.target.value)}
                className="bg-transparent border rounded px-1 py-0.5 text-[9px] font-semibold outline-none cursor-pointer hover:opacity-100 transition"
                style={{ 
                  color: textCol, 
                  borderColor: isLightBg ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.25)",
                }}
              >
                {fontOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
                    {opt.name.split(" ")[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Background Control */}
            <div className="flex items-center gap-1 text-[8px] font-semibold opacity-70" style={{ color: textCol }}>
              <span>BG:</span>
              <input
                type="color"
                value={activePreset.background}
                onChange={(e) => {
                  const updated = { ...activePreset, background: e.target.value };
                  onUpdatePreset(updated);
                }}
                className="w-3.5 h-3.5 rounded cursor-pointer border outline-none p-0 bg-transparent"
                style={{ borderColor: isLightBg ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.25)" }}
              />
            </div>
          </div>
        </div>

        {/* Color Hex Editing Input overlay (if editing) */}
        {editingColor && (
          <div 
            className="p-2.5 mb-3.5 rounded-xl flex flex-col gap-1.5 border shadow-sm backdrop-blur shrink-0"
            style={{ 
              backgroundColor: isLightBg ? "rgba(255,255,255,0.8)" : "rgba(15,15,15,0.8)",
              borderColor: validationError ? "#EF4444" : activePreset.primary,
              color: textCol
            }}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded border shadow" style={{ backgroundColor: /^#[0-9A-F]{6}$/i.test(hexInput) ? hexInput : "transparent", borderColor: isLightBg ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)" }}></div>
                <div className="text-[9px]">
                  <span className="opacity-60">Editing </span>
                  <span className="font-bold uppercase" style={{ color: activePreset.primary }}>{editingColor} Color</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={hexInput}
                  onChange={(e) => {
                    setHexInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="#FFFFFF"
                  className="bg-transparent text-[9px] font-mono px-1.5 py-0.5 rounded border text-center focus:ring-1 outline-none w-16"
                  style={{ 
                    color: textCol,
                    borderColor: isLightBg ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.25)",
                  }}
                />
                <button
                  onClick={handleColorSubmit}
                  className="p-1 rounded bg-emerald-600 text-white cursor-pointer transition flex items-center justify-center hover:scale-105 active:scale-95"
                  style={{ backgroundColor: activePreset.primary }}
                >
                  <Check size={10} />
                </button>
                <button
                  onClick={() => {
                    setEditingColor(null);
                    setValidationError(null);
                  }}
                  className="p-1 rounded cursor-pointer transition flex items-center justify-center hover:opacity-80"
                  style={{ backgroundColor: isLightBg ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)", color: textCol }}
                >
                  <X size={10} />
                </button>
              </div>
            </div>
            {validationError && (
              <div className="text-[8px] text-red-500 font-semibold text-left">
                {validationError}
              </div>
            )}
          </div>
        )}

        {/* Render Spec box preview directly within inline container */}
        <div className="flex-1 overflow-y-auto pr-1" style={{ color: textCol }}>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            
            {/* Swatches */}
            <div className="space-y-3">
              {[
                { role: "primary" as const, name: "Primary", hex: activePreset.primary, shades: activePreset.primaryShades },
                { role: "secondary" as const, name: "Secondary", hex: activePreset.secondary, shades: activePreset.secondaryShades },
                { role: "tertiary" as const, name: "Tertiary", hex: activePreset.tertiary, shades: activePreset.tertiaryShades },
                { role: "neutral" as const, name: "Neutral", hex: activePreset.neutral, shades: activePreset.neutralShades },
              ].map((colorItem) => {
                return (
                  <div
                    key={colorItem.role}
                    onClick={() => handleColorClick(colorItem.role, colorItem.hex)}
                    className="rounded-lg p-2 border border-slate-200/5 hover:border-pink-500/40 hover:scale-[1.01] transition-all cursor-pointer shadow-sm flex flex-col justify-between h-[74px]"
                    style={{ backgroundColor: cardBg }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-extrabold uppercase tracking-wider" style={{ color: textCol }}>
                        {colorItem.name}
                      </span>
                      <span className="text-[8px] font-mono opacity-60 font-bold" style={{ color: textCol }}>
                        {colorItem.hex.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex gap-0.5 mt-1.5">
                      {colorItem.shades.slice(0, 9).map((shade, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex-1 h-6 rounded-sm shadow-sm"
                          style={{ backgroundColor: shade }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Typography */}
            <div className="space-y-3">
              {[
                { role: "Headline", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "86px", textClass: "text-3xl font-extrabold" },
                { role: "Body", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "86px", textClass: "text-2xl font-semibold" },
                { role: "Label", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "86px", textClass: "text-lg font-medium" },
              ].map((spec) => {
                return (
                  <div
                    key={spec.role}
                    className="rounded-lg p-2 border border-slate-200/5 shadow-sm flex flex-col justify-between"
                    style={{ backgroundColor: cardBg, height: spec.height }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-bold uppercase tracking-widest" style={{ color: labelCol }}>
                        {spec.role}
                      </span>
                      <span className="text-[7px] font-mono opacity-50 truncate max-w-[60px]" style={{ color: labelCol }}>
                        {spec.fontLabel}
                      </span>
                    </div>
                    
                    <div className="flex-1 flex items-center justify-center py-1">
                      <span 
                        className={spec.textClass}
                        style={{ fontFamily: spec.font, color: textCol }}
                      >
                        {spec.size}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Buttons */}
            <div className="space-y-3">
              <div
                className="rounded-lg p-2.5 border border-slate-200/5 shadow-sm space-y-2 flex flex-col justify-center min-h-[142px]"
                style={{ backgroundColor: cardBg }}
              >
                <div className="flex gap-1.5">
                  <button
                    className="flex-1 text-[8px] font-bold py-1 px-1.5 rounded-md cursor-default shadow-sm"
                    style={{ backgroundColor: activePreset.primary, color: activePreset.background }}
                  >
                    Primary
                  </button>
                  <button
                    className="flex-1 text-[8px] font-bold py-1 px-1.5 rounded-md cursor-default shadow-sm text-white"
                    style={{ backgroundColor: activePreset.secondary }}
                  >
                    Secondary
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <button
                    className="flex-1 text-[8px] font-bold py-1 px-1.5 rounded-md cursor-default shadow-sm"
                    style={{ backgroundColor: activePreset.neutral, color: activePreset.background }}
                  >
                    Inverted
                  </button>
                  <button
                    className="flex-1 text-[8px] font-bold py-1 px-1.5 rounded-md cursor-default border"
                    style={{ borderColor: activePreset.primary, color: activePreset.primary, backgroundColor: "transparent" }}
                  >
                    Outlined
                  </button>
                </div>
              </div>

              <div
                className="rounded-lg p-2 border border-slate-200/5 shadow-sm flex flex-col gap-1.5 justify-center min-h-[90px]"
                style={{ backgroundColor: cardBg }}
              >
                {[activePreset.primary, activePreset.secondary, activePreset.neutral].map((col, idx) => (
                  <div key={idx} className="relative h-1 w-full rounded-full overflow-hidden bg-slate-500/10">
                    <div className="absolute top-0 left-0 h-full rounded-full" style={{ backgroundColor: col, width: idx === 0 ? "85%" : idx === 1 ? "60%" : "75%" }} />
                  </div>
                ))}
              </div>

              <div className="flex gap-1.5 h-11">
                <div
                  className="flex-1 rounded-lg border border-slate-200/5 shadow-sm flex items-center justify-center cursor-pointer hover:brightness-110 active:scale-95 transition-all"
                  style={{ backgroundColor: cardBg }}
                >
                  <span className="text-xl">✏️</span>
                </div>
                <div
                  className="flex-1 rounded-lg border border-slate-200/5 shadow-sm flex items-center justify-center gap-1 cursor-pointer hover:brightness-110 active:scale-95 transition-all"
                  style={{ backgroundColor: cardBg }}
                >
                  <span 
                    className="px-2 py-1 rounded-full text-[9px] font-extrabold uppercase whitespace-nowrap flex items-center gap-1"
                    style={{ backgroundColor: `${activePreset.secondary}30`, color: activePreset.secondary }}
                  >
                    <span className="text-xs">🏷️</span> Label
                  </span>
                </div>
              </div>
            </div>

            {/* Search & Navigation */}
            <div className="space-y-3">
              <div
                className="rounded-lg p-3 border border-slate-200/5 shadow-sm flex flex-col justify-center min-h-[86px]"
                style={{ backgroundColor: cardBg }}
              >
                <div 
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold text-slate-400 cursor-pointer hover:opacity-90 active:scale-98 transition-all"
                  style={{ backgroundColor: activePreset.background, borderColor: activePreset.primary + "30" }}
                >
                  <span className="text-sm">🔍</span>
                  <span className="opacity-70">Search...</span>
                </div>
              </div>

              <div
                className="rounded-lg p-3 border border-slate-200/5 shadow-sm flex flex-col items-center justify-center min-h-[96px]"
                style={{ backgroundColor: cardBg }}
              >
                <div 
                  className="flex items-center justify-around gap-2 p-1.5 rounded-full w-full max-w-[120px] shadow-sm"
                  style={{ backgroundColor: activePreset.primary + "15" }}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-base shadow cursor-pointer hover:scale-105 active:scale-95 transition-all" style={{ backgroundColor: activePreset.primary }}>
                    🏠
                  </div>
                  <span className="text-sm opacity-65 cursor-pointer hover:opacity-100 hover:scale-105 transition-all">🔍</span>
                  <span className="text-sm opacity-65 cursor-pointer hover:opacity-100 hover:scale-105 transition-all">👤</span>
                </div>
              </div>

              <div
                className="rounded-lg p-3 border border-slate-200/5 shadow-sm flex items-center justify-around min-h-[56px]"
                style={{ backgroundColor: cardBg }}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow cursor-pointer hover:scale-110 active:scale-90 transition-all hover:brightness-115" style={{ backgroundColor: activePreset.primary }}>🎨</div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow cursor-pointer hover:scale-110 active:scale-90 transition-all hover:brightness-115" style={{ backgroundColor: activePreset.secondary }}>🌿</div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow cursor-pointer hover:scale-110 active:scale-90 transition-all hover:brightness-115" style={{ backgroundColor: activePreset.neutral }}>🏷️</div>
                <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-sm shadow cursor-pointer hover:scale-110 active:scale-90 transition-all hover:bg-red-700">🗑️</div>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div 
        id="design-system-spec-modal"
        className="relative w-full max-w-5xl bg-[#111420] text-slate-100 rounded-3xl border border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-pink-500 animate-pulse"></div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 uppercase tracking-widest">
                Interactive Design System Spec Editor
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Current Active Style Token Preset: <span className="font-semibold text-slate-200">{activePreset.name}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {onSyncFromLayout && (
              <button
                onClick={onSyncFromLayout}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer transition shadow-sm flex items-center gap-1.5"
                title="Sync Design System & Reference Sheet directly from active Canvas Layouts"
              >
                <RefreshCw size={13} className="animate-pulse" />
                <span>Sync From Layouts</span>
              </button>
            )}
            <button
              onClick={() => onDropStyleGuide(activePreset)}
              className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-xs font-bold text-white cursor-pointer transition shadow-sm flex items-center gap-1"
              title="Add this layout to the infinite design canvas"
            >
              <Palette size={13} />
              <span>Add to Canvas</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Outer content scroll container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Edit Tokens Action Bar */}
          <div className="p-4 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders size={15} className="text-pink-400" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Interactive Tokens Controller:
              </span>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              {/* Font Picker */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Typography Font:</span>
                <select
                  value={activePreset.fontFamily}
                  onChange={(e) => handleFontChange(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer hover:border-slate-700"
                >
                  {fontOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Background Color */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Canvas Background:</span>
                <input
                  type="color"
                  value={activePreset.background}
                  onChange={(e) => {
                    const updated = { ...activePreset, background: e.target.value };
                    onUpdatePreset(updated);
                  }}
                  className="w-6 h-6 rounded cursor-pointer border border-slate-800 outline-none"
                />
                <span className="font-mono text-xs text-slate-300">{activePreset.background.toUpperCase()}</span>
              </div>
            </div>
          </div>

          {/* Color Hex Editing Input overlay (if editing) */}
          {editingColor && (
            <div 
              className="p-4 bg-slate-950/80 border rounded-2xl flex flex-col gap-2 animate-in slide-in-from-top-1 duration-150"
              style={{ borderColor: validationError ? "#EF4444" : "rgba(236, 72, 153, 0.3)" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border border-slate-800 shadow" style={{ backgroundColor: /^#[0-9A-F]{6}$/i.test(hexInput) ? hexInput : "transparent" }}></div>
                  <div className="text-xs">
                    <span className="text-slate-400">Editing </span>
                    <span className="font-bold uppercase text-pink-400">{editingColor} Color</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => {
                      setHexInput(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="#FFFFFF"
                    className="bg-slate-900 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-800 text-slate-100 outline-none focus:border-pink-500"
                  />
                  <button
                    onClick={handleColorSubmit}
                    className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition flex items-center justify-center"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => {
                      setEditingColor(null);
                      setValidationError(null);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition flex items-center justify-center"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              {validationError && (
                <div className="text-xs text-red-400 font-semibold text-left">
                  {validationError}
                </div>
              )}
            </div>
          )}

          {/* THE DESIGN SYSTEM SPECIFICATION BOX LAYOUT (Looking EXACTLY like the user's second image!) */}
          <div className="border border-slate-800/80 rounded-2xl p-6 relative shadow-inner" style={{ backgroundColor: activePreset.background }}>
            
            {/* Embedded Tiny Label specifying canvas theme */}
            <div className="absolute top-3 left-4 text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400 opacity-60">
              {activePreset.name} Active Token Map
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
              
              {/* 1. COLUMN 1: Colors Column (Swatches with 9 shade cells) */}
              <div className="space-y-4">
                {[
                  { role: "primary" as const, name: "Primary", hex: activePreset.primary, shades: activePreset.primaryShades },
                  { role: "secondary" as const, name: "Secondary", hex: activePreset.secondary, shades: activePreset.secondaryShades },
                  { role: "tertiary" as const, name: "Tertiary", hex: activePreset.tertiary, shades: activePreset.tertiaryShades },
                  { role: "neutral" as const, name: "Neutral", hex: activePreset.neutral, shades: activePreset.neutralShades },
                ].map((colorItem) => {
                  const isLightBg = activePreset.background.toLowerCase() === "#faf7f2" || activePreset.background.toLowerCase() === "#fafbfd" || activePreset.background.toLowerCase() === "#f5f5f0" || activePreset.background.toLowerCase() === "#f0f9ff" || activePreset.background.toLowerCase() === "#f4f3f0" || activePreset.background.toLowerCase() === "#fcfcfc" || activePreset.background.toLowerCase() === "#faf5ef" || activePreset.background.toLowerCase() === "#fff1f2";
                  const cardBg = isLightBg ? "#F5F3EE" : "#111420";
                  const textCol = isLightBg ? "#2D2924" : "#FFFFFF";
                  
                  return (
                    <div
                      key={colorItem.role}
                      onClick={() => handleColorClick(colorItem.role, colorItem.hex)}
                      className="rounded-xl p-3 border border-slate-200/5 hover:border-pink-500/40 hover:scale-[1.01] transition-all cursor-pointer shadow-md flex flex-col justify-between h-[86px]"
                      style={{ backgroundColor: cardBg }}
                    >
                      {/* Top label and hex */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: textCol }}>
                          {colorItem.name}
                        </span>
                        <span className="text-[9px] font-mono opacity-60 font-bold" style={{ color: textCol }}>
                          {colorItem.hex.toUpperCase()}
                        </span>
                      </div>

                      {/* 9 Shade Cells */}
                      <div className="flex gap-0.5 mt-2">
                        {colorItem.shades.slice(0, 9).map((shade, sIdx) => (
                          <div
                            key={sIdx}
                            className="flex-1 h-8 rounded-sm shadow-sm"
                            style={{ backgroundColor: shade }}
                            title={`Shade ${sIdx + 1}: ${shade}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 2. COLUMN 2: Typography Column */}
              <div className="space-y-4">
                {[
                  { role: "Headline", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "100px", textClass: "text-4xl font-extrabold" },
                  { role: "Body", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "100px", textClass: "text-3xl font-semibold" },
                  { role: "Label", font: activePreset.fontFamily, size: "Aa", fontLabel: activePreset.fontFamily.split(",")[0].replace(/'|"/g, ""), height: "100px", textClass: "text-xl font-medium" },
                ].map((spec) => {
                  const isLightBg = activePreset.background.toLowerCase() === "#faf7f2" || activePreset.background.toLowerCase() === "#fafbfd" || activePreset.background.toLowerCase() === "#f5f5f0" || activePreset.background.toLowerCase() === "#f0f9ff" || activePreset.background.toLowerCase() === "#f4f3f0" || activePreset.background.toLowerCase() === "#fcfcfc" || activePreset.background.toLowerCase() === "#faf5ef" || activePreset.background.toLowerCase() === "#fff1f2";
                  const cardBg = isLightBg ? "#F5F3EE" : "#111420";
                  const textCol = isLightBg ? "#2C2520" : "#FFFFFF";
                  const labelCol = isLightBg ? "#5A524A" : "#94A3B8";

                  return (
                    <div
                      key={spec.role}
                      className="rounded-xl p-3 border border-slate-200/5 shadow-md flex flex-col justify-between"
                      style={{ backgroundColor: cardBg, height: spec.height }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: labelCol }}>
                          {spec.role}
                        </span>
                        <span className="text-[8px] font-mono opacity-50 truncate max-w-[80px]" style={{ color: labelCol }}>
                          {spec.fontLabel}
                        </span>
                      </div>
                      
                      <div className="flex-1 flex items-center justify-center py-2">
                        <span 
                          className={spec.textClass}
                          style={{ fontFamily: spec.font, color: textCol }}
                        >
                          {spec.size}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3. COLUMN 3: Interactive Mock Elements & Button Layouts */}
              <div className="space-y-4">
                {/* Buttons block */}
                <div
                  className="rounded-xl p-3 border border-slate-200/5 shadow-md space-y-2.5 flex flex-col justify-center min-h-[162px]"
                  style={{
                    backgroundColor:
                      activePreset.background.toLowerCase() === "#faf7f2" ||
                      activePreset.background.toLowerCase() === "#fafbfd" ||
                      activePreset.background.toLowerCase() === "#fcfcfc" ||
                      activePreset.background.toLowerCase() === "#faf5ef" ||
                      activePreset.background.toLowerCase() === "#fff1f2"
                        ? "#F5F3EE"
                        : "#111420",
                  }}
                >
                  <div className="flex gap-2">
                    {/* Primary Button */}
                    <button
                      className="flex-1 text-[9px] font-bold py-1 px-2 rounded-lg cursor-default shadow-sm transition"
                      style={{
                        backgroundColor: activePreset.primary,
                        color: activePreset.background,
                      }}
                    >
                      Primary
                    </button>
                    {/* Secondary Button */}
                    <button
                      className="flex-1 text-[9px] font-bold py-1 px-2 rounded-lg cursor-default shadow-sm transition text-white"
                      style={{
                        backgroundColor: activePreset.secondary,
                      }}
                    >
                      Secondary
                    </button>
                  </div>

                  <div className="flex gap-2">
                    {/* Inverted Button */}
                    <button
                      className="flex-1 text-[9px] font-bold py-1 px-2 rounded-lg cursor-default shadow-sm transition"
                      style={{
                        backgroundColor: activePreset.neutral,
                        color: activePreset.background,
                      }}
                    >
                      Inverted
                    </button>
                    {/* Outlined Button */}
                    <button
                      className="flex-1 text-[9px] font-bold py-1 px-2 rounded-lg cursor-default border transition"
                      style={{
                        borderColor: activePreset.primary,
                        color: activePreset.primary,
                        backgroundColor: "transparent",
                      }}
                    >
                      Outlined
                    </button>
                  </div>
                </div>

                {/* Accent line visualizer card */}
                <div
                  className="rounded-xl p-3 border border-slate-200/5 shadow-md flex flex-col gap-2 justify-center min-h-[110px]"
                  style={{
                    backgroundColor:
                      activePreset.background.toLowerCase() === "#faf7f2" ||
                      activePreset.background.toLowerCase() === "#fafbfd" ||
                      activePreset.background.toLowerCase() === "#fcfcfc" ||
                      activePreset.background.toLowerCase() === "#faf5ef" ||
                      activePreset.background.toLowerCase() === "#fff1f2"
                        ? "#F5F3EE"
                        : "#111420",
                  }}
                >
                  {[activePreset.primary, activePreset.secondary, activePreset.neutral].map((col, idx) => (
                    <div key={idx} className="relative h-1.5 w-full rounded-full overflow-hidden bg-slate-500/10">
                      <div className="absolute top-0 left-0 h-full rounded-full" style={{ backgroundColor: col, width: idx === 0 ? "85%" : idx === 1 ? "60%" : "75%" }} />
                    </div>
                  ))}
                </div>

                {/* Badge tag chip row */}
                <div className="flex gap-2">
                  <div
                    className="flex-1 rounded-xl p-2.5 border border-slate-200/5 shadow-md flex items-center justify-center"
                    style={{
                      backgroundColor:
                        activePreset.background.toLowerCase() === "#faf7f2" ||
                        activePreset.background.toLowerCase() === "#fafbfd" ||
                        activePreset.background.toLowerCase() === "#fcfcfc" ||
                        activePreset.background.toLowerCase() === "#faf5ef" ||
                        activePreset.background.toLowerCase() === "#fff1f2"
                          ? "#F5F3EE"
                          : "#111420",
                    }}
                  >
                    <span className="text-xs">✏️</span>
                  </div>
                  <div
                    className="flex-1 rounded-xl p-2.5 border border-slate-200/5 shadow-md flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor:
                        activePreset.background.toLowerCase() === "#faf7f2" ||
                        activePreset.background.toLowerCase() === "#fafbfd" ||
                        activePreset.background.toLowerCase() === "#fcfcfc" ||
                        activePreset.background.toLowerCase() === "#faf5ef" ||
                        activePreset.background.toLowerCase() === "#fff1f2"
                          ? "#F5F3EE"
                          : "#111420",
                    }}
                  >
                    <span 
                      className="px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase"
                      style={{ backgroundColor: `${activePreset.secondary}30`, color: activePreset.secondary }}
                    >
                      🏷️ Label
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. COLUMN 4: Search Bar input & Dock navigation pill */}
              <div className="space-y-4">
                {/* Search field mock */}
                <div
                  className="rounded-xl p-3 border border-slate-200/5 shadow-md flex flex-col justify-center min-h-[100px]"
                  style={{
                    backgroundColor:
                      activePreset.background.toLowerCase() === "#faf7f2" ||
                      activePreset.background.toLowerCase() === "#fafbfd" ||
                      activePreset.background.toLowerCase() === "#fcfcfc" ||
                      activePreset.background.toLowerCase() === "#faf5ef" ||
                      activePreset.background.toLowerCase() === "#fff1f2"
                        ? "#F5F3EE"
                        : "#111420",
                  }}
                >
                  <div 
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[10px] font-semibold opacity-60 text-slate-400"
                    style={{
                      backgroundColor: activePreset.background,
                      borderColor: activePreset.primary + "20"
                    }}
                  >
                    <span>🔍</span>
                    <span>Search...</span>
                  </div>
                </div>

                {/* Dock list pill mock */}
                <div
                  className="rounded-xl p-3 border border-slate-200/5 shadow-md flex flex-col items-center justify-center min-h-[110px]"
                  style={{
                    backgroundColor:
                      activePreset.background.toLowerCase() === "#faf7f2" ||
                      activePreset.background.toLowerCase() === "#fafbfd" ||
                      activePreset.background.toLowerCase() === "#fcfcfc" ||
                      activePreset.background.toLowerCase() === "#faf5ef" ||
                      activePreset.background.toLowerCase() === "#fff1f2"
                        ? "#F5F3EE"
                        : "#111420",
                  }}
                >
                  <div 
                    className="flex items-center justify-around gap-1 px-2 py-1 rounded-full w-full max-w-[120px]"
                    style={{ backgroundColor: activePreset.primary + "15" }}
                  >
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px]" style={{ backgroundColor: activePreset.primary }}>
                      🏠
                    </div>
                    <span className="text-[10px] opacity-50">🔍</span>
                    <span className="text-[10px] opacity-50">👤</span>
                  </div>
                </div>

                {/* Tiny Floating Action Grid */}
                <div
                  className="rounded-xl p-3 border border-slate-200/5 shadow-md flex items-center justify-around min-h-[50px]"
                  style={{
                    backgroundColor:
                      activePreset.background.toLowerCase() === "#faf7f2" ||
                      activePreset.background.toLowerCase() === "#fafbfd" ||
                      activePreset.background.toLowerCase() === "#fcfcfc" ||
                      activePreset.background.toLowerCase() === "#faf5ef" ||
                      activePreset.background.toLowerCase() === "#fff1f2"
                        ? "#F5F3EE"
                        : "#111420",
                  }}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px]" style={{ backgroundColor: activePreset.primary }}>🎨</div>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px]" style={{ backgroundColor: activePreset.secondary }}>🌿</div>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px]" style={{ backgroundColor: activePreset.neutral }}>🏷️</div>
                  <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center text-[8px]">🗑️</div>
                </div>
              </div>

            </div>
          </div>
          
          <div className="text-center text-[10px] text-slate-500 font-mono">
            💡 Any changes made to the design tokens above will automatically apply to all active canvases using the old color/font values instantly!
          </div>
        </div>
      </div>
    </div>
  );
}
