import { useState, useEffect } from "react";
import { VectorLayer, ToolMode, Viewport } from "./types";
import Toolbar from "./components/Toolbar";
import LayerSidebar from "./components/LayerSidebar";
import PropertiesSidebar from "./components/PropertiesSidebar";
import DesignCanvas from "./components/DesignCanvas";
import CodeExportModal from "./components/CodeExportModal";
import DesignSystemSpec from "./components/DesignSystemSpec";
import AIPromptBar from "./components/AIPromptBar";
import { DesignSystemItem } from "./components/AIPromptBar";
import { PRESET_COMPONENTS } from "./utils/presets";
import { STYLE_PRESETS, StylePreset } from "./utils/stylePresets";
import { generateStyleGuideLayers } from "./utils/styleGuideGenerator";
import { enrichLayersWithFullScroll } from "./utils/fullScrollEnhancer";

import HomeDashboard from "./components/HomeDashboard";
import { RemixTemplate } from "./utils/remixTemplates";
import { reflowFrames, orderedFrames } from "./utils/layoutReflow";

export default function App() {
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [showHome, setShowHome] = useState(true);

  // Clear old/empty projects on first load - only keep projects with actual layers
  useEffect(() => {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith("project_")) {
        try {
          const item = localStorage.getItem(key);
          if (item) {
            const project = JSON.parse(item);
            if (!project.layers || project.layers.length === 0) {
              localStorage.removeItem(key);
            }
          }
        } catch {
          localStorage.removeItem(key);
        }
      }
    }
  }, []);

  // Two Modes: view | edit
  const [mode, setMode] = useState<"view" | "edit">("edit");
  const [activePreset, setActivePreset] = useState<StylePreset>(STYLE_PRESETS[0]);

  // App state for the magic drawing simulator
  const [drawingQueue, setDrawingQueue] = useState<VectorLayer[]>([]);
  const [aiDrawingCursor, setAiDrawingCursor] = useState<{
    x: number;
    y: number;
    visible: boolean;
    targetName?: string;
    activeType?: string;
  } | null>(null);

  // Initialize layers as empty - user starts with a blank canvas
  const [layers, setLayers] = useState<VectorLayer[]>([]);

  // Editor states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>("select");
  const [canvasBg, setCanvasBg] = useState("#F3F4F6"); // Matches light gray
  const [showGrid, setShowGrid] = useState(true);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSpecOpen, setIsSpecOpen] = useState(false);
  const [selectedDesignSystem, setSelectedDesignSystem] = useState<DesignSystemItem | null>(null);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [projectTitle, setProjectTitle] = useState("Untitled Design");

  // Infinite canvas viewport offsets - zoomed out and panned to show everything nicely
  const [viewport, setViewport] = useState<Viewport>({
    x: 80,
    y: 80,
    zoom: 0.35,
  });

  // Auto-save to localStorage whenever layers or title change
  useEffect(() => {
    if (currentProjectId && !showHome) {
      const projectData = {
        id: currentProjectId,
        name: projectTitle,
        lastModified: Date.now(),
        layers: layers
      };
      localStorage.setItem(`project_${currentProjectId}`, JSON.stringify(projectData));
    }
  }, [layers, projectTitle, currentProjectId, showHome]);

  const handleSaveProject = () => {
    if (currentProjectId) {
      const projectData = {
        id: currentProjectId,
        name: projectTitle,
        lastModified: Date.now(),
        layers: layers
      };
      localStorage.setItem(`project_${currentProjectId}`, JSON.stringify(projectData));
    }
  };

  const handleOpenProject = (id: string) => {
    const data = localStorage.getItem(`project_${id}`);
    if (data) {
      const parsed = JSON.parse(data);
      if (parsed.layers) {
        setLayers(reflowFrames(parsed.layers, { startY: 50 }));
        setCurrentProjectId(id);
        setProjectTitle(parsed.name || "Untitled Design");
        setShowHome(false);
      }
    }
  };

  // Manual "Arrange Layouts" - reflows every frame into a clean inline sequence
  const handleArrangeLayouts = () => {
    saveToHistory(layers);
    setLayers((prev) => reflowFrames(prev, { startY: 50 }));
  };

  const handleCreateProject = () => {
    const id = Date.now().toString();
    
    // Start with an empty canvas - no presets loaded
    const newLayers: VectorLayer[] = [];
    
    setLayers(newLayers);
    setCurrentProjectId(id);
    setProjectTitle("Untitled Design");
    
    const projectData = {
      id,
      name: "Untitled Design",
      lastModified: Date.now(),
      layers: newLayers
    };
    localStorage.setItem(`project_${id}`, JSON.stringify(projectData));
    
    setShowHome(false);
  };

  const handleRemixTemplate = (template: RemixTemplate) => {
    const id = Date.now().toString();

    const timestamp = Date.now();
    const newLayers: VectorLayer[] = template.layers.map((l) => ({
      ...l,
      id: `${l.id}-${timestamp}`,
      parentId: l.parentId ? `${l.parentId}-${timestamp}` : undefined,
    }));

    // Reflow all frames into a clean inline sequence (Design System first, then layouts)
    const arrangedLayers = reflowFrames(newLayers, { startY: 50 });

    setLayers(arrangedLayers);
    setCurrentProjectId(id);
    setProjectTitle(template.name);

    const projectData = {
      id,
      name: template.name,
      lastModified: Date.now(),
      layers: arrangedLayers,
    };
    localStorage.setItem(`project_${id}`, JSON.stringify(projectData));

    setViewport({ x: 40, y: 60, zoom: 0.5 });
    setShowHome(false);
  };

  // Undo and Redo stacks for history management
  const [undoStack, setUndoStack] = useState<VectorLayer[][]>([]);
  const [redoStack, setRedoStack] = useState<VectorLayer[][]>([]);

  // Push a state change to the undo stack
  const saveToHistory = (currentLayers: VectorLayer[]) => {
    setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(currentLayers))]);
    setRedoStack([]); // Clear redo stack on new action
  };

  const handleAddLayer = (newLayer: VectorLayer) => {
    saveToHistory(layers);
    setLayers((prev) => [...prev, newLayer]);
  };

  const repaintLayersWithPreset = (
    layersList: VectorLayer[],
    oldPreset: StylePreset,
    newPreset: StylePreset
  ): VectorLayer[] => {
    const oldPrimary = oldPreset.primary;
    const oldSecondary = oldPreset.secondary;
    const oldTertiary = oldPreset.tertiary;
    const oldNeutral = oldPreset.neutral;
    const oldBg = oldPreset.background;
    const oldFont = oldPreset.fontFamily;

    const newPrimary = newPreset.primary;
    const newSecondary = newPreset.secondary;
    const newTertiary = newPreset.tertiary;
    const newNeutral = newPreset.neutral;
    const newBg = newPreset.background;
    const newFont = newPreset.fontFamily;

    return layersList.map((layer) => {
      // Skip style-guide elements since they are re-generated
      if (layer.id.startsWith("style-guide") || layer.id.startsWith("sg-") || layer.parentId === "style-guide") {
        return layer;
      }

      const updated = { ...layer };

      const mapColor = (col: string | undefined): string | undefined => {
        if (!col) return col;
        const colUpper = col.toUpperCase();

        if (colUpper === oldPrimary.toUpperCase()) return newPrimary;
        const pIdx = oldPreset.primaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (pIdx !== -1) return newPreset.primaryShades[pIdx] || newPrimary;

        if (colUpper === oldSecondary.toUpperCase()) return newSecondary;
        const sIdx = oldPreset.secondaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (sIdx !== -1) return newPreset.secondaryShades[sIdx] || newSecondary;

        if (colUpper === oldTertiary.toUpperCase()) return newTertiary;
        const tIdx = oldPreset.tertiaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (tIdx !== -1) return newPreset.tertiaryShades[tIdx] || newTertiary;

        if (colUpper === oldNeutral.toUpperCase()) return newNeutral;
        const nIdx = oldPreset.neutralShades.findIndex(s => s.toUpperCase() === colUpper);
        if (nIdx !== -1) return newPreset.neutralShades[nIdx] || newNeutral;

        if (colUpper === oldBg.toUpperCase()) return newBg;

        return col;
      };

      if (updated.fill) updated.fill = mapColor(updated.fill);
      if (updated.color) updated.color = mapColor(updated.color);
      if (updated.stroke) updated.stroke = mapColor(updated.stroke);

      if (updated.type === "text") {
        updated.fontFamily = newFont;
      }

      return updated;
    });
  };

  const handleUpdateLayer = (id: string, updates: Partial<VectorLayer>) => {
    setLayers((prev) => {
      const layer = prev.find((l) => l.id === id);
      if (!layer) return prev;

      // Calculate position offset (translation dx, dy)
      let dx = 0;
      let dy = 0;
      if (updates.x !== undefined) dx = updates.x - layer.x;
      if (updates.y !== undefined) dy = updates.y - layer.y;

      // Calculate scale factors (for width and height resize)
      let scaleX = 1;
      let scaleY = 1;
      if (updates.width !== undefined && layer.width > 0) {
        scaleX = updates.width / layer.width;
      }
      if (updates.height !== undefined && layer.height > 0) {
        scaleY = updates.height / layer.height;
      }

      let nextLayers = prev;

      // If we have translations or scales, we apply them to all child/grandchild elements recursively
      if (dx !== 0 || dy !== 0 || scaleX !== 1 || scaleY !== 1) {
        const getDescendants = (parentId: string): string[] => {
          const children = prev.filter((l) => l.parentId === parentId);
          let list = children.map((l) => l.id);
          for (const child of children) {
            list = [...list, ...getDescendants(child.id)];
          }
          return list;
        };

        const descendantIds = getDescendants(id);

        if (descendantIds.length > 0) {
          nextLayers = prev.map((l) => {
            if (l.id === id) {
              return { ...l, ...updates };
            }
            if (descendantIds.includes(l.id)) {
              // Calculate relative position to parent before update
              const rx = l.x - layer.x;
              const ry = l.y - layer.y;

              // Compute new position
              const parentNewX = updates.x !== undefined ? updates.x : layer.x;
              const parentNewY = updates.y !== undefined ? updates.y : layer.y;

              const newX = parentNewX + rx * scaleX;
              const newY = parentNewY + ry * scaleY;

              const childUpdates: Partial<VectorLayer> = {
                x: newX,
                y: newY,
                width: l.width * scaleX,
                height: l.height * scaleY,
              };

              // If it's a text layer, scale its fontSize too
              if (l.type === "text" && l.fontSize) {
                const scaleAvg = (scaleX + scaleY) / 2;
                childUpdates.fontSize = Math.max(6, Math.round(l.fontSize * scaleAvg));
              }

              return { ...l, ...childUpdates };
            }
            return l;
          });
        } else {
          nextLayers = prev.map((l) => (l.id === id ? { ...l, ...updates } : l));
        }
      } else {
        nextLayers = prev.map((l) => (l.id === id ? { ...l, ...updates } : l));
      }

      // Check if user edited a Style Guide swatch circle
      const isStyleGuideCircle = id.includes("sg-color-slip-circle-");
      if (isStyleGuideCircle && (updates.fill || updates.color)) {
        const parts = id.split("-");
        const indexStr = parts[4];
        const index = parseInt(indexStr, 10);
        const newColor = updates.fill || updates.color;
        if (newColor && !isNaN(index)) {
          const updatedPreset = { ...activePreset };
          if (index === 0) updatedPreset.primary = newColor;
          else if (index === 1) updatedPreset.secondary = newColor;
          else if (index === 2) updatedPreset.tertiary = newColor;
          else if (index === 3) updatedPreset.neutral = newColor;

          // Propagate change and repaint all layouts
          nextLayers = repaintLayersWithPreset(nextLayers, activePreset, updatedPreset);
          setActivePreset(updatedPreset);

          // Re-generate the style guide layers
          const styleGuide = generateStyleGuideLayers(updatedPreset, 50, 50);
          nextLayers = [
            ...nextLayers.filter(l => !l.id.includes("style-guide-") && !l.id.includes("sg-") && l.parentId !== "style-guide"),
            ...styleGuide
          ];
          return nextLayers;
        }
      }

      // If user modified a layout component's colors, automatically extract and update the style guide!
      const isLayoutElement = !id.includes("style-guide-") && !id.includes("sg-") && layer.parentId !== "style-guide";
      if (isLayoutElement && (updates.fill || updates.color || updates.stroke)) {
        const nonGuideLayers = nextLayers.filter((l) => 
          l.id !== "style-guide" && 
          !l.id.includes("style-guide-") && 
          !l.id.includes("sg-") &&
          l.parentId !== "style-guide" && 
          !(l.parentId && l.parentId.includes("style-guide-"))
        );
        
        // Find all non-transparent/non-neutral colors in the layout
        const fills = nonGuideLayers
          .map((l) => l.fill)
          .filter((f) => f && f !== "transparent" && f !== "#FFFFFF" && f !== "#000000" && f !== "none") as string[];
        
        const textColors = nonGuideLayers
          .map((l) => l.color)
          .filter((c) => c && c !== "transparent" && c !== "#FFFFFF" && c !== "#000000") as string[];

        const allColors = [...fills, ...textColors];

        // Compute frequencies of each color used
        const freq: { [key: string]: number } = {};
        allColors.forEach((c) => {
          const clean = c.toUpperCase();
          freq[clean] = (freq[clean] || 0) + 1;
        });

        const sortedColors = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
        if (sortedColors.length > 0) {
          const mainFrame = nonGuideLayers.find((l) => l.type === "frame");
          const bgFill = mainFrame?.fill || activePreset.background;

          const primary = sortedColors[0] || activePreset.primary;
          const secondary = sortedColors[1] || sortedColors[0] || activePreset.secondary;
          const tertiary = sortedColors[2] || activePreset.tertiary;
          const neutral = sortedColors[3] || activePreset.neutral;

          const makeShades = (color: string) => [
            color, color, color, color, color, color, color, color, color
          ];

          const textLayer = nonGuideLayers.find((l) => l.type === "text" && (l as any).fontFamily);
          const font = textLayer ? (textLayer as any).fontFamily : activePreset.fontFamily;

          const dynamicPreset = {
            ...activePreset,
            background: bgFill,
            primary,
            secondary,
            tertiary,
            neutral,
            fontFamily: font,
            primaryShades: makeShades(primary),
            secondaryShades: makeShades(secondary),
            tertiaryShades: makeShades(tertiary),
            neutralShades: makeShades(neutral),
          };

          setActivePreset(dynamicPreset);
          setCanvasBg("#F3F4F6"); // Force light gray canvas

          // Update Style Guide layers
          const styleGuide = generateStyleGuideLayers(dynamicPreset, 50, 50);
          nextLayers = [
            ...nonGuideLayers,
            ...styleGuide
          ];
        }
      }

      return nextLayers;
    });
  };

  const handleDeleteLayer = (id: string) => {
    saveToHistory(layers);
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleClearAll = () => {
    // Non-blocking clear to an empty canvas
    saveToHistory(layers);
    setLayers([]);
    setSelectedId(null);
  };

  // Helper: Extract color, typography, and background tokens dynamically to auto-update Design System spec board!
  const updateStyleGuideFromNewLayers = (newLayers: VectorLayer[]): VectorLayer[] | undefined => {
    // Find all non-transparent/non-neutral colors
    const fills = newLayers
      .map((l) => l.fill)
      .filter((f) => f && f !== "transparent" && f !== "#FFFFFF" && f !== "#000000" && f !== "none") as string[];
    
    const textColors = newLayers
      .map((l) => l.color)
      .filter((c) => c && c !== "transparent" && c !== "#FFFFFF" && c !== "#000000") as string[];

    const allColors = [...fills, ...textColors];

    // Compute frequencies of each color used
    const freq: { [key: string]: number } = {};
    allColors.forEach((c) => {
      const clean = c.toUpperCase();
      freq[clean] = (freq[clean] || 0) + 1;
    });

    const sortedColors = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);

    // Detect primary frame background fill
    const mainFrame = newLayers.find((l) => l.type === "frame");
    const bgFill = mainFrame?.fill || activePreset.background;

    // Build custom color tokens based on real layout colors
    const primary = sortedColors[0] || activePreset.primary;
    const secondary = sortedColors[1] || sortedColors[0] || activePreset.secondary;
    const tertiary = sortedColors[2] || activePreset.tertiary;
    const neutral = sortedColors[3] || activePreset.neutral;

    const makeShades = (color: string) => [
      color, color, color, color, color, color, color, color, color
    ];

    // Detect typography font family
    const textLayer = newLayers.find((l) => l.type === "text" && (l as any).fontFamily);
    const font = textLayer ? (textLayer as any).fontFamily : activePreset.fontFamily;

    // Create a dynamic, non-fixed style preset
    const dynamicPreset: StylePreset = {
      id: `dynamic-${Date.now()}`,
      name: "Dynamic Generated Specimen",
      background: bgFill,
      primary,
      secondary,
      tertiary,
      neutral,
      fontFamily: font,
      primaryShades: makeShades(primary),
      secondaryShades: makeShades(secondary),
      tertiaryShades: makeShades(tertiary),
      neutralShades: makeShades(neutral),
    };

    setActivePreset(dynamicPreset);
    setCanvasBg("#F3F4F6"); // Force light gray canvas

    // Return the freshly generated style guide layers at standard specimen position (50, 50)
    return generateStyleGuideLayers(dynamicPreset, 50, 50);
  };

  const handleSyncFromLayouts = () => {
    // Extract non-style-guide layers
    const nonGuideLayers = layers.filter((l) => 
      l.id !== "style-guide" && 
      !l.id.startsWith("style-guide-") && 
      !l.id.startsWith("sg-") &&
      l.parentId !== "style-guide" && 
      !(l.parentId && l.parentId.startsWith("style-guide-")) &&
      !(l.parentId && l.parentId.startsWith("sg-"))
    );

    if (nonGuideLayers.length === 0) return;

    // Find all non-transparent/non-neutral colors in the layout
    const fills = nonGuideLayers
      .map((l) => l.fill)
      .filter((f) => f && f !== "transparent" && f !== "#FFFFFF" && f !== "#000000" && f !== "none") as string[];
    
    const textColors = nonGuideLayers
      .map((l) => l.color)
      .filter((c) => c && c !== "transparent" && c !== "#FFFFFF" && c !== "#000000") as string[];

    const allColors = [...fills, ...textColors];

    // Compute frequencies of each color used
    const freq: { [key: string]: number } = {};
    allColors.forEach((c) => {
      const clean = c.toUpperCase();
      freq[clean] = (freq[clean] || 0) + 1;
    });

    const sortedColors = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
    
    // Detect primary frame background fill
    const mainFrame = nonGuideLayers.find((l) => l.type === "frame");
    const bgFill = mainFrame?.fill || activePreset.background;

    // Build custom color tokens based on real layout colors
    const primary = sortedColors[0] || activePreset.primary;
    const secondary = sortedColors[1] || sortedColors[0] || activePreset.secondary;
    const tertiary = sortedColors[2] || activePreset.tertiary;
    const neutral = sortedColors[3] || activePreset.neutral;

    const makeShades = (color: string) => [
      color, color, color, color, color, color, color, color, color
    ];

    // Detect typography font family
    const textLayer = nonGuideLayers.find((l) => l.type === "text" && (l as any).fontFamily);
    const font = textLayer ? (textLayer as any).fontFamily : activePreset.fontFamily;

    // Create a dynamic style preset
    const dynamicPreset: StylePreset = {
      ...activePreset,
      id: `dynamic-${Date.now()}`,
      name: "Canvas Generated Spec",
      background: bgFill,
      primary,
      secondary,
      tertiary,
      neutral,
      fontFamily: font,
      primaryShades: makeShades(primary),
      secondaryShades: makeShades(secondary),
      tertiaryShades: makeShades(tertiary),
      neutralShades: makeShades(neutral),
    };

    saveToHistory(layers);
    setActivePreset(dynamicPreset);
    setCanvasBg("#F3F4F6"); // Force light gray canvas

    // Generate style guide layers at (50, 50)
    const styleGuide = generateStyleGuideLayers(dynamicPreset, 50, 50);

    // Check if Design System Spec frame exists, if not recreate
    const hasSpec = nonGuideLayers.some((l) => l.id === "design-system-spec-canvas");
    const specFrameArr: VectorLayer[] = [];
    if (!hasSpec) {
      specFrameArr.push({
        id: "design-system-spec-canvas",
        type: "frame",
        name: "Design System Spec",
        x: 50,
        y: 50,
        width: 660,
        height: 520,
        fill: "transparent",
        stroke: "transparent",
        strokeWidth: 0,
        borderRadius: 0,
        opacity: 1,
      });
    }

    setLayers([...nonGuideLayers, ...styleGuide, ...specFrameArr]);
  };

  // Magic Drawing Cursor Queue Processor Loop
  useEffect(() => {
    if (drawingQueue.length === 0) {
      if (aiDrawingCursor?.visible) {
        const timer = setTimeout(() => {
          setAiDrawingCursor(null);
        }, 800);
        return () => clearTimeout(timer);
      }
      return;
    }

    const interval = setInterval(() => {
      setDrawingQueue((prevQueue) => {
        if (prevQueue.length === 0) return prevQueue;

        const nextLayer = prevQueue[0];
        const remaining = prevQueue.slice(1);

        // Position the magic drawing cursor directly over the center of the elements
        setAiDrawingCursor({
          x: nextLayer.x + nextLayer.width / 2,
          y: nextLayer.y + nextLayer.height / 2,
          visible: true,
          targetName: nextLayer.name,
          activeType: nextLayer.type,
        });

        // Restore target layer opacity with a snap zoom transition
        setLayers((currentLayers) =>
          currentLayers.map((l) =>
            l.id === nextLayer.id ? { ...l, opacity: (nextLayer as any).originalOpacity ?? 1 } : l
          )
        );

        return remaining;
      });
    }, 40); // Rapid, high-performance draw pacing

    return () => clearInterval(interval);
  }, [drawingQueue]);

  const handleAddPreset = (
    presetLayers: VectorLayer[],
    dropCoords?: { x: number; y: number },
    keepOriginalCoords = false
  ) => {
    saveToHistory(layers);
    const minX = Math.min(...presetLayers.map((l: any) => l.x || 0));
    const minY = Math.min(...presetLayers.map((l: any) => l.y || 0));
    
    const timestamp = Date.now();

    let xOffset = 2150;
    let yOffset = 50;
    if (dropCoords) {
      const maxX = Math.max(...presetLayers.map((l: any) => (l.x || 0) + (l.width || 0)));
      const maxY = Math.max(...presetLayers.map((l: any) => (l.y || 0) + (l.height || 0)));
      const width = maxX - minX;
      const height = maxY - minY;
      
      xOffset = dropCoords.x - width / 2;
      yOffset = dropCoords.y - height / 2;
    } else if (keepOriginalCoords && layers.length > 0) {
      // Stack side-by-side next to the existing elements with spacing
      const existingMaxX = Math.max(...layers.map((l) => (l.x || 0) + (l.width || 0)));
      xOffset = existingMaxX + 150;
    } else if (keepOriginalCoords) {
      xOffset = 50; // Use clean default starting edge
    }

    // Map new presets to fresh absolute coordinates and tag their initial opacity to 0
    const mappedLayers = presetLayers.map((l) => {
      const origOpacity = l.opacity !== undefined ? l.opacity : 1;
      let finalX = l.x - minX + xOffset;
      let finalY = l.y - minY + yOffset;
      if (keepOriginalCoords) {
        // Keep exactly as generated
        finalX = l.x;
        finalY = l.y;
      }

      let layerFill = l.fill;
      // Force white background for all frame artboards as requested
      if (l.type === "frame") {
        layerFill = "#FFFFFF";
      }

      return {
        ...l,
        fill: layerFill,
        id: `${l.id}-${timestamp}`,
        parentId: l.parentId ? `${l.parentId}-${timestamp}` : undefined,
        x: finalX,
        y: finalY,
        opacity: 0, // start fully hidden for drawing cursor reveal!
        originalOpacity: origOpacity, // cache actual opacity
      } as VectorLayer;
    });

    // Auto-extract colors from layouts to build dynamic style guide specimen
    const updatedStyleGuide = updateStyleGuideFromNewLayers(mappedLayers);

    setLayers((prev) => {
      // Exclude old Style Guide elements from the canvas
      const filteredPrev = prev.filter((l) => 
        l.id !== "style-guide" && 
        !l.id.startsWith("style-guide-") && 
        !l.id.startsWith("sg-") &&
        l.parentId !== "style-guide" && 
        !(l.parentId && l.parentId.startsWith("style-guide-")) &&
        !(l.parentId && l.parentId.startsWith("sg-"))
      );

      const combined = [...filteredPrev, ...mappedLayers];
      if (updatedStyleGuide) {
        combined.push(...updatedStyleGuide);
      }

      // Guarantee the Design System Spec interactive canvas component is present
      const hasSpec = combined.some((l) => l.id === "design-system-spec-canvas");
      if (!hasSpec) {
        combined.push({
          id: "design-system-spec-canvas",
          type: "frame",
          name: "Design System Spec",
          x: 50,
          y: 50,
          width: 660,
          height: 520,
          fill: "transparent",
          stroke: "transparent",
          strokeWidth: 0,
          borderRadius: 0,
          opacity: 1,
        });
      }

      // Reflow everything into a clean inline sequence so nothing overlaps
      return reflowFrames(combined, { startY: 50 });
    });

    // Sort layers in highly realistic construction order: Frames, Shapes, then Typography overlays!
    const sortedForDrawing = [...mappedLayers].sort((a, b) => {
      if (a.type === "frame" && b.type !== "frame") return -1;
      if (a.type !== "frame" && b.type === "frame") return 1;
      if (a.type === "rect" && b.type === "text") return -1;
      if (a.type === "text" && b.type === "rect") return 1;
      return 0;
    });

    setDrawingQueue(sortedForDrawing);
  };

  // Reorder layer stack index (Bring Forward / Send Backward)
  const handleReorderLayer = (id: string, direction: "up" | "down") => {
    saveToHistory(layers);
    const index = layers.findIndex((l) => l.id === id);
    if (index === -1) return;

    const newLayers = [...layers];
    if (direction === "up" && index < layers.length - 1) {
      // Swap with next element
      newLayers[index] = layers[index + 1];
      newLayers[index + 1] = layers[index];
    } else if (direction === "down" && index > 0) {
      // Swap with previous element
      newLayers[index] = layers[index - 1];
      newLayers[index - 1] = layers[index];
    }
    setLayers(newLayers);
  };

  // Global style guide color mapping and transformer on preset change
  const handleSelectPreset = (newPreset: StylePreset) => {
    saveToHistory(layers);

    const oldPrimary = activePreset.primary;
    const oldSecondary = activePreset.secondary;
    const oldTertiary = activePreset.tertiary;
    const oldNeutral = activePreset.neutral;
    const oldBg = activePreset.background;
    const oldFont = activePreset.fontFamily;

    const newPrimary = newPreset.primary;
    const newSecondary = newPreset.secondary;
    const newTertiary = newPreset.tertiary;
    const newNeutral = newPreset.neutral;
    const newBg = newPreset.background;
    const newFont = newPreset.fontFamily;

    const updatedLayers = layers.map((layer) => {
      let updated = { ...layer };

      const mapColor = (col: string | undefined): string | undefined => {
        if (!col) return col;
        const colUpper = col.toUpperCase();

        if (colUpper === oldPrimary.toUpperCase()) return newPrimary;
        const pIdx = activePreset.primaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (pIdx !== -1) return newPreset.primaryShades[pIdx] || newPrimary;

        if (colUpper === oldSecondary.toUpperCase()) return newSecondary;
        const sIdx = activePreset.secondaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (sIdx !== -1) return newPreset.secondaryShades[sIdx] || newSecondary;

        if (colUpper === oldTertiary.toUpperCase()) return newTertiary;
        const tIdx = activePreset.tertiaryShades.findIndex(s => s.toUpperCase() === colUpper);
        if (tIdx !== -1) return newPreset.tertiaryShades[tIdx] || newTertiary;

        if (colUpper === oldNeutral.toUpperCase()) return newNeutral;
        const nIdx = activePreset.neutralShades.findIndex(s => s.toUpperCase() === colUpper);
        if (nIdx !== -1) return newPreset.neutralShades[nIdx] || newNeutral;

        if (colUpper === oldBg.toUpperCase()) return newBg;

        return col;
      };

      if (updated.fill) updated.fill = mapColor(updated.fill);
      if (updated.color) updated.color = mapColor(updated.color);
      if (updated.stroke) updated.stroke = mapColor(updated.stroke);

      if (updated.type === "text") {
        updated.fontFamily = newFont;
      }

      return updated;
    });

    // Extract non-style-guide layers to clean up the canvas correctly
    const cleanLayers = updatedLayers.filter((l) => 
      l.id !== "style-guide" && 
      !l.id.startsWith("style-guide-") && 
      !l.id.startsWith("sg-") &&
      l.parentId !== "style-guide" && 
      !(l.parentId && l.parentId.startsWith("style-guide-")) &&
      !(l.parentId && l.parentId.startsWith("sg-"))
    );

    // Re-generate style guide dynamically so that it matches newPreset perfectly
    const styleGuide = generateStyleGuideLayers(newPreset, 750, 50);

    // Check if Design System Spec frame exists, if not recreate
    const hasSpec = cleanLayers.some((l) => l.id === "design-system-spec-canvas");
    const specFrameArr: VectorLayer[] = [];
    if (!hasSpec) {
      specFrameArr.push({
        id: "design-system-spec-canvas",
        type: "frame",
        name: "Design System Spec",
        x: 50,
        y: 50,
        width: 660,
        height: 520,
        fill: "transparent",
        stroke: "transparent",
        strokeWidth: 0,
        borderRadius: 0,
        opacity: 1,
      });
    }

    setActivePreset(newPreset);
    setLayers(reflowFrames([...cleanLayers, ...styleGuide, ...specFrameArr], { startY: 50 }));
    setCanvasBg("#F3F4F6"); // Force light gray canvas
  };

  // Generate and inject complete Style Guide elements
  const handleDropStyleGuide = (preset: StylePreset) => {
    saveToHistory(layers);
    const guideLayers = generateStyleGuideLayers(preset, 120, 120);
    setLayers((prev) => [...prev, ...guideLayers]);

    // Find the guide frame and select it
    const guideFrame = guideLayers.find((l) => l.type === "frame");
    if (guideFrame) {
      setSelectedId(guideFrame.id);
    }

    setViewport({
      x: 100,
      y: 100,
      zoom: 0.8,
    });
  };

  // Focus and pan canvas directly to center on the Design System Spec frame
  const handleFocusSpec = () => {
    setViewport({
      x: 120,
      y: 80,
      zoom: 0.8,
    });
    setSelectedId("design-system-spec-canvas");
  };
  const handleAlign = (alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    if (!selectedId) return;
    const layer = layers.find((l) => l.id === selectedId);
    if (!layer) return;

    saveToHistory(layers);
    const updates: Partial<VectorLayer> = {};

    switch (alignment) {
      case "left":
        updates.x = 0;
        break;
      case "center":
        updates.x = 500 - layer.width / 2;
        break;
      case "right":
        updates.x = 1000 - layer.width;
        break;
      case "top":
        updates.y = 0;
        break;
      case "middle":
        updates.y = 325 - layer.height / 2;
        break;
      case "bottom":
        updates.y = 650 - layer.height;
        break;
    }

    handleUpdateLayer(selectedId, updates);
  };

  // History rollback routines (Undo/Redo)
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setRedoStack((prev) => [...prev, JSON.parse(JSON.stringify(layers))]);
    setLayers(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(layers))]);
    setLayers(next);
  };

  // Keyboard Event Handlers (hotkeys and delete selection)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const activeTag = activeEl?.tagName;
      // Skip keyboard shortcuts when typing in input fields, textareas, or contentEditable elements
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || (activeEl as HTMLElement)?.isContentEditable) return;

      // Tool Switching Shortcuts
      switch (e.key.toLowerCase()) {
        case "v":
          setToolMode("select");
          break;
        case "f":
          setToolMode("frame");
          break;
        case "r":
          setToolMode("rect");
          break;
        case "o":
          setToolMode("circle");
          break;
        case "t":
          setToolMode("text");
          break;
        case "h":
          setToolMode("pan");
          break;
        case "delete":
        case "backspace":
          if (selectedId) {
            handleDeleteLayer(selectedId);
          }
          break;
      }

      // Undo / Redo Shortcuts
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, layers, undoStack, redoStack]);

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;

  if (showHome) {
    return (
      <HomeDashboard
        onCreateProject={handleCreateProject}
        onOpenProject={handleOpenProject}
        onRemixTemplate={handleRemixTemplate}
      />
    );
  }

  return (
    <div
      id="lume-studio-app"
      className="flex flex-col h-screen w-screen overflow-hidden bg-zinc-950 font-sans text-slate-200"
    >
      {/* 1. Top Core Toolbar */}
        <Toolbar
          activeTool={toolMode}
          setActiveTool={setToolMode}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          viewport={viewport}
          setViewport={setViewport}
          onClearAll={handleClearAll}
          onOpenExport={() => setIsExportOpen(true)}
          onOpenSpec={handleFocusSpec}
          mode={mode}
          setMode={setMode}
          activePreset={activePreset}
          setActivePreset={handleSelectPreset}
          onDropStyleGuide={handleDropStyleGuide}
          onGoHome={() => setShowHome(true)}
          onSave={handleSaveProject}
          onToggleLayers={() => setLeftSidebarCollapsed((prev) => !prev)}
          layersCount={layers.length}
          projectTitle={projectTitle}
          onTitleChange={setProjectTitle}
        />

      {/* 2. Main Workspace Layout Area */}
      <div id="workspace-layout-core" className="flex flex-1 overflow-hidden relative">
        {/* Inline Layer Tree Panel (dropdown below hamburger) */}
        <LayerSidebar
          layers={layers}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          onUpdateLayer={handleUpdateLayer}
          onDeleteLayer={handleDeleteLayer}
          onReorderLayer={handleReorderLayer}
          isCollapsed={leftSidebarCollapsed}
          onToggleCollapse={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
        />

        {/* Central Workspace Component (Infinite Canvas) */}
        <DesignCanvas
          layers={layers}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          toolMode={toolMode}
          setToolMode={setToolMode}
          viewport={viewport}
          setViewport={setViewport}
          onUpdateLayer={handleUpdateLayer}
          onAddLayer={handleAddLayer}
          onAddPreset={handleAddPreset}
          canvasBg={canvasBg}
          showGrid={showGrid}
          mode={mode}
          onDeleteLayer={handleDeleteLayer}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          activePreset={activePreset}
          onUpdatePreset={handleSelectPreset}
          onOpenExport={() => setIsExportOpen(true)}
          onOpenSpec={() => setIsSpecOpen(true)}
          onSyncFromLayout={handleSyncFromLayouts}
          aiDrawingCursor={aiDrawingCursor}
        />

        {/* Right Properties Panel Inspector */}
        <PropertiesSidebar
          selectedLayer={selectedLayer}
          onUpdateLayer={handleUpdateLayer}
          onAlign={handleAlign}
          onDeleteLayer={handleDeleteLayer}
          totalLayers={layers.length}
          isCollapsed={rightSidebarCollapsed}
          onToggleCollapse={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
          activeTool={toolMode}
          setActiveTool={setToolMode}
          mode={mode}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          onDropStyleGuide={handleDropStyleGuide}
          onSyncFromLayout={handleSyncFromLayouts}
        />

        {/* Floating Bottom AI Agent Input Bar (Clean Prompt Bar) */}
        <AIPromptBar
          onAddPreset={handleAddPreset}
          setViewport={setViewport}
          existingLayersCount={layers.length}
          layers={layers}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          selectedDesignSystem={selectedDesignSystem}
          setSelectedDesignSystem={setSelectedDesignSystem}
          onTitleGenerated={setProjectTitle}
        />
      </div>

      {/* 3. Global AI Code Export Sheet Overlay */}
      <CodeExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        layers={layers}
      />

      {/* 4. Interactive Design System Specification Box Editor Modal */}
      <DesignSystemSpec
        isOpen={isSpecOpen}
        onClose={() => setIsSpecOpen(false)}
        activePreset={activePreset}
        onUpdatePreset={(updated) => {
          handleSelectPreset(updated);
        }}
        onDropStyleGuide={handleDropStyleGuide}
        onSyncFromLayout={handleSyncFromLayouts}
      />
    </div>
  );
}
