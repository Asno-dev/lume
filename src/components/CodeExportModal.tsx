import { useState, useEffect, useCallback } from "react";
import {
  X,
  Code,
  FileCode,
  Sparkles,
  Copy,
  Check,
  Play,
  FileText,
  Loader2,
  Download,
  FolderArchive,
  Image as ImageIcon,
  Palette,
  Layers,
  BookOpen,
  FileJson,
} from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { toPng } from "html-to-image";
import { VectorLayer, AICodeExport } from "../types";

interface CodeExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  layers: VectorLayer[];
  activePreset?: any;
}

export default function CodeExportModal({
  isOpen,
  onClose,
  layers,
  activePreset,
}: CodeExportModalProps) {
  const [framework, setFramework] = useState<"react-tailwind" | "html-css">("react-tailwind");
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [exportData, setExportData] = useState<AICodeExport | null>(null);
  const [copied, setCopied] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<"code" | "preview">("code");
  const [error, setError] = useState<string | null>(null);
  const [refinementPrompt, setRefinementPrompt] = useState("");

  // Generate design system documentation
  const generateDesignSystemDoc = useCallback((): string => {
    const nonGuideLayers = layers.filter(
      (l) =>
        !l.id.startsWith("style-guide") &&
        !l.id.startsWith("sg-") &&
        l.parentId !== "style-guide" &&
        !(l.parentId && l.parentId.startsWith("style-guide-")) &&
        !(l.parentId && l.parentId.startsWith("sg-")) &&
        l.id !== "design-system-spec-canvas"
    );

    // Extract colors
    const fills = nonGuideLayers
      .map((l) => l.fill)
      .filter((f) => f && f !== "transparent" && f !== "none") as string[];
    const textColors = nonGuideLayers
      .map((l) => l.color)
      .filter((c) => c && c !== "transparent") as string[];
    const allColors = [...new Set([...fills, ...textColors])];

    // Extract fonts
    const fonts = nonGuideLayers
      .filter((l) => l.type === "text" && l.fontFamily)
      .map((l) => l.fontFamily as string);
    const uniqueFonts = [...new Set(fonts)];

    // Extract font sizes
    const fontSizes = nonGuideLayers
      .filter((l) => l.type === "text" && l.fontSize)
      .map((l) => l.fontSize as number);
    const uniqueSizes = [...new Set(fontSizes)].sort((a, b) => a - b);

    // Extract border radius values
    const radiuses = nonGuideLayers
      .filter((l) => l.borderRadius)
      .map((l) => l.borderRadius as number);
    const uniqueRadiuses = [...new Set(radiuses)].sort((a, b) => a - b);

    return `# Design System Documentation

## Color Palette
${allColors.map((c, i) => `- **Color ${i + 1}:** ${c}`).join("\n")}

## Typography
### Font Families
${uniqueFonts.length > 0 ? uniqueFonts.map((f) => `- ${f}`).join("\n") : "- system-ui, sans-serif (default)"}

### Font Sizes
${uniqueSizes.length > 0 ? uniqueSizes.map((s) => `- ${s}px`).join("\n") : "- 14px (default)"}

## Border Radius
${uniqueRadiuses.length > 0 ? uniqueRadiuses.map((r) => `- ${r}px`).join("\n") : "- 0px (sharp edges)"}

## Design Tokens (CSS Variables)
\`\`\`css
:root {
${allColors.map((c, i) => `  --color-${i + 1}: ${c};`).join("\n")}
  --font-primary: ${uniqueFonts[0] || "system-ui, sans-serif"};
  --radius-sm: ${uniqueRadiuses[0] || 4}px;
  --radius-md: ${uniqueRadiuses[1] || 8}px;
  --radius-lg: ${uniqueRadiuses[2] || 16}px;
}
\`\`\`
`;
  }, [layers]);

  // Generate style guide documentation
  const generateStyleGuideDoc = useCallback((): string => {
    const frames = layers.filter((l) => l.type === "frame" && !l.parentId);
    const textLayers = layers.filter((l) => l.type === "text");

    return `# Style Guide

## Component Inventory
Total Layers: ${layers.length}
- Frames: ${frames.length}
- Text Elements: ${textLayers.length}
- Rectangles: ${layers.filter((l) => l.type === "rect").length}
- Circles: ${layers.filter((l) => l.type === "circle").length}

## Layout Frames
${frames.map((f) => `### ${f.name}
- Size: ${f.width}x${f.height}px
- Position: (${f.x}, ${f.y})
- Background: ${f.fill || "transparent"}
`).join("\n")}

## Typography Scale
${[...new Set(textLayers.map((l) => l.fontSize || 14))].sort((a, b) => a - b).map((size) => `- ${size}px`).join("\n")}
`;
  }, [layers]);

  // Generate layer structure document
  const generateLayerStructure = useCallback((): string => {
    const buildTree = (parentId?: string, depth = 0): string => {
      const children = layers.filter((l) => l.parentId === parentId);
      return children
        .map((l) => {
          const indent = "  ".repeat(depth);
          const childTree = buildTree(l.id, depth + 1);
          return `${indent}- **${l.name || l.id}** (${l.type}) [${l.width}x${l.height}] @ (${l.x}, ${l.y})${l.fill ? ` fill:${l.fill}` : ""}${l.text ? ` text:"${l.text.substring(0, 30)}${l.text.length > 30 ? "..." : ""}"` : ""}
${childTree}`;
        })
        .join("");
    };

    return `# Layer Structure (Component Hierarchy)

${buildTree()}
`;
  }, [layers]);

  // Download Full Package (Code + Images + Design System)
  const handleDownloadFullPackage = async () => {
    if (!exportData) return;
    setIsExportingZip(true);
    try {
      const zip = new JSZip();

      // 1. Add Code files
      const codeFolder = zip.folder("code");
      if (codeFolder) {
        if (framework === "react-tailwind") {
          codeFolder.file("App.tsx", exportData.code);
          codeFolder.file("index.css", `@import "tailwindcss";\n\nbody {\n  margin: 0;\n  background: #09090b;\n  color: #f4f4f5;\n  font-family: system-ui, sans-serif;\n}`);
          codeFolder.file("package.json", JSON.stringify({
            name: "lume-exported-design",
            private: true,
            version: "1.0.0",
            type: "module",
            scripts: {
              dev: "vite",
              build: "tsc && vite build",
              preview: "vite preview"
            },
            dependencies: {
              react: "^18.3.1",
              "react-dom": "^18.3.1",
              "lucide-react": "^0.344.0",
              tailwindcss: "^4.0.0"
            },
            devDependencies: {
              "@types/react": "^18.3.3",
              "@types/react-dom": "^18.3.0",
              "@vitejs/plugin-react": "^4.3.1",
              typescript: "^5.5.3",
              vite: "^5.4.1"
            }
          }, null, 2));
          codeFolder.file("index.html", `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Exported App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`);
        } else {
          codeFolder.file("index.html", `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>${exportData.css || ""}</style>
</head>
<body>
  ${exportData.code}
</body>
</html>`);
          codeFolder.file("styles.css", exportData.css || "");
        }
      }

      // 2. Capture Canvas elements / Design Sheets as images
      const imagesFolder = zip.folder("design-assets");
      const canvasEl = document.getElementById("lume-studio-canvas") || document.getElementById("workspace-layout-core");
      if (canvasEl && imagesFolder) {
        try {
          const canvasDataUrl = await toPng(canvasEl, { quality: 0.95 });
          const base64Data = canvasDataUrl.replace(/^data:image\/png;base64,/, "");
          imagesFolder.file("full-canvas-layout.png", base64Data, { base64: true });
        } catch (e) {
          console.error("Canvas capture warning:", e);
        }
      }

      const specEl = document.getElementById("design-system-spec-canvas");
      if (specEl && imagesFolder) {
        try {
          const specDataUrl = await toPng(specEl, { quality: 0.95 });
          const base64Data = specDataUrl.replace(/^data:image\/png;base64,/, "");
          imagesFolder.file("design-system-style-guide.png", base64Data, { base64: true });
        } catch (e) {
          console.error("Spec capture warning:", e);
        }
      }

      // 3. Export each frame as separate PNG
      const frameLayers = layers.filter((l) => l.type === "frame" && !l.parentId && !l.id.startsWith("style-guide") && !l.id.startsWith("sg-"));
      for (const frame of frameLayers.slice(0, 10)) { // Limit to 10 frames
        const frameEl = document.querySelector(`[data-layer-id="${frame.id}"]`) as HTMLElement;
        if (frameEl && imagesFolder) {
          try {
            const frameDataUrl = await toPng(frameEl, { quality: 0.95 });
            const base64Data = frameDataUrl.replace(/^data:image\/png;base64,/, "");
            imagesFolder.file(`layout-${frame.name.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.png`, base64Data, { base64: true });
          } catch (e) {
            console.error(`Frame capture warning for ${frame.name}:`, e);
          }
        }
      }

      // 4. Add Design System Documentation
      zip.file("design-system/README.md", generateDesignSystemDoc());

      // 5. Add Style Guide
      zip.file("style-guide/README.md", generateStyleGuideDoc());

      // 6. Add Layer Structure
      zip.file("design-assets/layer-structure.md", generateLayerStructure());

      // 7. Add Design Tokens JSON
      const nonGuideLayers = layers.filter(
        (l) =>
          !l.id.startsWith("style-guide") &&
          !l.id.startsWith("sg-") &&
          l.parentId !== "style-guide"
      );
      const fills = nonGuideLayers.map((l) => l.fill).filter((f) => f && f !== "transparent" && f !== "none") as string[];
      const textColors = nonGuideLayers.map((l) => l.color).filter((c) => c && c !== "transparent") as string[];
      const allColors = [...new Set([...fills, ...textColors])];

      zip.file("design-system/tokens.json", JSON.stringify({
        colors: allColors.reduce((acc, c, i) => ({ ...acc, [`color-${i + 1}`]: c }), {}),
        typography: {
          fontFamily: [...new Set(nonGuideLayers.filter((l) => l.type === "text" && l.fontFamily).map((l) => l.fontFamily as string))],
          fontSizes: [...new Set(nonGuideLayers.filter((l) => l.type === "text" && l.fontSize).map((l) => l.fontSize as number))].sort((a, b) => a - b),
        },
        borderRadius: [...new Set(nonGuideLayers.filter((l) => l.borderRadius).map((l) => l.borderRadius as number))].sort((a, b) => a - b),
      }, null, 2));

      // 8. Add AI Agent Context
      const aiContext = `# AI Agent Context

This design package contains a complete UI/UX design with:
- **${layers.length} total layers** across **${frameLayers.length} layout frames**
- **${allColors.length} unique colors** in the palette
- **Exported code** in ${framework === "react-tailwind" ? "React + Tailwind CSS" : "HTML + CSS"} format

## How to Use
1. Import the \`code/\` folder into your project
2. Reference \`design-system/tokens.json\` for design tokens
3. Use \`design-assets/\` images for visual reference
4. Follow \`design-system/README.md\` for styling guidelines

## For AI Agents
- Layer hierarchy is in \`design-assets/layer-structure.md\`
- Design tokens are machine-readable in \`design-system/tokens.json\`
- Visual layouts are in \`design-assets/\` as PNG images
`;
      zip.file("AI_AGENT_CONTEXT.md", aiContext);

      // 9. README with instructions
      zip.file("README.md", `# Lume Design Export Package

## Contents
- \`code/\` - Production-ready ${framework === "react-tailwind" ? "React + Tailwind CSS" : "HTML + CSS"} code
- \`design-assets/\` - Layout images and layer structure
- \`design-system/\` - Color palette, typography, and design tokens
- \`style-guide/\` - Component inventory and styling guidelines
- \`AI_AGENT_CONTEXT.md\` - Context for AI agents to understand the design

## Quick Start
\`\`\`bash
cd code
npm install
npm run dev
\`\`\`

## Generated by Lume
`);

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, `lume-complete-design-${Date.now()}.zip`);
    } catch (err) {
      console.error("Full Package Error:", err);
    } finally {
      setIsExportingZip(false);
    }
  };

  // Download Code ZIP only
  const handleDownloadCodeZip = async () => {
    if (!exportData) return;
    setIsExportingZip(true);
    try {
      const zip = new JSZip();

      if (framework === "react-tailwind") {
        zip.file("src/App.tsx", exportData.code);
        zip.file("src/index.css", `@import "tailwindcss";\n\nbody {\n  margin: 0;\n  background: #09090b;\n  color: #f4f4f5;\n  font-family: system-ui, sans-serif;\n}`);
        zip.file("package.json", JSON.stringify({
          name: "lume-exported-design",
          private: true,
          version: "1.0.0",
          type: "module",
          scripts: { dev: "vite", build: "tsc && vite build", preview: "vite preview" },
          dependencies: { react: "^18.3.1", "react-dom": "^18.3.1", "lucide-react": "^0.344.0", tailwindcss: "^4.0.0" },
          devDependencies: { "@types/react": "^18.3.3", "@types/react-dom": "^18.3.0", "@vitejs/plugin-react": "^4.3.1", typescript: "^5.5.3", vite: "^5.4.1" }
        }, null, 2));
        zip.file("index.html", `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Exported App</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>`);
        zip.file("README.md", `# Exported Lume Design Project\n\nRun \`npm install\` then \`npm run dev\` to launch your application.`);
      } else {
        zip.file("index.html", `<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="UTF-8">\n  <script src="https://cdn.tailwindcss.com"></script>\n  <style>${exportData.css || ""}</style>\n</head>\n<body>\n  ${exportData.code}\n</body>\n</html>`);
        zip.file("styles.css", exportData.css || "");
        zip.file("README.md", `# Exported HTML Design\n\nOpen index.html in any web browser.`);
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `lume-code-files-${Date.now()}.zip`);
    } catch (err) {
      console.error("ZIP Generation Error:", err);
    } finally {
      setIsExportingZip(false);
    }
  };

  // Export Layout Image PNG
  const handleExportLayoutImage = async () => {
    const canvasEl = document.getElementById("lume-studio-canvas") || document.getElementById("workspace-layout-core");
    if (!canvasEl) return;
    try {
      const dataUrl = await toPng(canvasEl, { quality: 0.95 });
      saveAs(dataUrl, `layout-design-${Date.now()}.png`);
    } catch (err) {
      console.error("Image Export Error:", err);
    }
  };

  // Local fallback code generator
  const generateLocalCodeFallback = (layersList: VectorLayer[], selectedFramework: "react-tailwind" | "html-css"): AICodeExport => {
    const layoutFrames = layersList.filter((l) => l.type === "frame" && !l.id.includes("style-guide") && !l.id.includes("sg-"));
    const rootLayers = layersList.filter((l) => !l.parentId && !l.id.includes("style-guide") && !l.id.includes("sg-"));

    if (selectedFramework === "react-tailwind") {
      let code = `import React from 'react';\n\nexport default function ExportedDesign() {\n  return (\n    <div className="w-full min-h-screen bg-zinc-950 text-slate-100 p-8 flex flex-wrap gap-8 items-start justify-center">\n`;

      if (layoutFrames.length > 0) {
        layoutFrames.forEach((frame) => {
          const children = layersList.filter((c) => c.parentId === frame.id);
          code += `      {/* Frame: ${frame.name} */}\n`;
          code += `      <div className="relative overflow-hidden rounded-2xl shadow-2xl border border-zinc-800" style={{ width: ${Math.round(frame.width)}, height: ${Math.round(frame.height)}, backgroundColor: '${frame.fill || '#18181b'}' }}>\n`;

          children.forEach((c) => {
            const relX = Math.round(c.x - frame.x);
            const relY = Math.round(c.y - frame.y);

            if (c.type === "text") {
              code += `        <div className="absolute flex items-center font-semibold" style={{ left: ${relX}, top: ${relY}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, color: '${c.color || '#f4f4f5'}', fontSize: '${c.fontSize || 14}px' }}>\n          ${c.text || ''}\n        </div>\n`;
            } else if (c.type === "circle") {
              code += `        <div className="absolute rounded-full" style={{ left: ${relX}, top: ${relY}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, backgroundColor: '${c.fill || '#a855f7'}' }} />\n`;
            } else {
              code += `        <div className="absolute rounded-xl" style={{ left: ${relX}, top: ${relY}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, backgroundColor: '${c.fill || '#27272a'}' }} />\n`;
            }
          });

          code += `      </div>\n\n`;
        });
      } else if (rootLayers.length > 0) {
        code += `      {/* Canvas Layout Artboard */}\n`;
        code += `      <div className="relative w-[1000px] h-[600px] overflow-hidden rounded-2xl shadow-2xl border border-zinc-800 bg-zinc-900">\n`;
        rootLayers.forEach((c) => {
          if (c.type === "text") {
            code += `        <div className="absolute flex items-center font-semibold" style={{ left: ${Math.round(c.x)}, top: ${Math.round(c.y)}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, color: '${c.color || '#f4f4f5'}', fontSize: '${c.fontSize || 14}px' }}>\n          ${c.text || ''}\n        </div>\n`;
          } else if (c.type === "circle") {
            code += `        <div className="absolute rounded-full" style={{ left: ${Math.round(c.x)}, top: ${Math.round(c.y)}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, backgroundColor: '${c.fill || '#a855f7'}' }} />\n`;
          } else {
            code += `        <div className="absolute rounded-xl" style={{ left: ${Math.round(c.x)}, top: ${Math.round(c.y)}, width: ${Math.round(c.width)}, height: ${Math.round(c.height)}, backgroundColor: '${c.fill || '#27272a'}' }} />\n`;
          }
        });
        code += `      </div>\n\n`;
      } else {
        code += `      <div className="p-8 text-center text-zinc-400">No active design elements found. Draw elements on canvas to export.</div>\n`;
      }

      code += `    </div>\n  );\n}\n`;

      return {
        code,
        designerNotes: "Compiled production-ready React component with Tailwind CSS layout positioning.",
        suggestedImports: ["lucide-react", "tailwindcss"]
      };
    } else {
      let code = `<div class="w-full min-h-screen bg-zinc-950 text-slate-100 p-8 flex flex-wrap gap-8 items-start justify-center">\n`;

      if (layoutFrames.length > 0) {
        layoutFrames.forEach((frame) => {
          const children = layersList.filter((c) => c.parentId === frame.id);
          code += `  <!-- Frame: ${frame.name} -->\n`;
          code += `  <div class="relative overflow-hidden rounded-2xl shadow-2xl border border-zinc-800" style="width: ${Math.round(frame.width)}px; height: ${Math.round(frame.height)}px; background-color: ${frame.fill || '#18181b'};">\n`;

          children.forEach((c) => {
            const relX = Math.round(c.x - frame.x);
            const relY = Math.round(c.y - frame.y);

            if (c.type === "text") {
              code += `    <div class="absolute flex items-center font-semibold" style="left: ${relX}px; top: ${relY}px; width: ${Math.round(c.width)}px; height: ${Math.round(c.height)}px; color: ${c.color || '#f4f4f5'}; font-size: ${c.fontSize || 14}px;">\n      ${c.text || ''}\n    </div>\n`;
            } else {
              code += `    <div class="absolute rounded-xl" style="left: ${relX}px; top: ${relY}px; width: ${Math.round(c.width)}px; height: ${Math.round(c.height)}px; background-color: ${c.fill || '#27272a'};"></div>\n`;
            }
          });

          code += `  </div>\n\n`;
        });
      } else if (rootLayers.length > 0) {
        code += `  <div class="relative w-[1000px] h-[600px] overflow-hidden rounded-2xl shadow-2xl border border-zinc-800 bg-zinc-900">\n`;
        rootLayers.forEach((c) => {
          if (c.type === "text") {
            code += `    <div class="absolute flex items-center font-semibold" style="left: ${Math.round(c.x)}px; top: ${Math.round(c.y)}px; width: ${Math.round(c.width)}px; height: ${Math.round(c.height)}px; color: ${c.color || '#f4f4f5'}; font-size: ${c.fontSize || 14}px;">\n      ${c.text || ''}\n    </div>\n`;
          } else {
            code += `    <div class="absolute rounded-xl" style="left: ${Math.round(c.x)}px; top: ${Math.round(c.y)}px; width: ${Math.round(c.width)}px; height: ${Math.round(c.height)}px; background-color: ${c.fill || '#27272a'};"></div>\n`;
          }
        });
        code += `  </div>\n\n`;
      }

      code += `</div>`;

      return {
        code,
        css: "body { margin: 0; background: #09090b; }",
        designerNotes: "Compiled production-ready HTML structure with inline CSS styles.",
        suggestedImports: ["tailwindcss"]
      };
    }
  };

  // Fetch compiled code from the server
  const handleExport = async (customRefine?: string) => {
    setIsLoading(true);
    setExportData(null);
    setError(null);

    const activeRefinement = customRefine || refinementPrompt;

    try {
      const response = await fetch("/api/ai/export-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layers, framework, refinePrompt: activeRefinement }),
      });

      const data = await response.json();
      if (!response.ok || data.error || !data.code) {
        const fallback = generateLocalCodeFallback(layers, framework);
        setExportData(fallback);
      } else {
        setExportData(data);
      }
    } catch (err: any) {
      console.error("Export Error, using local compiler:", err);
      const fallback = generateLocalCodeFallback(layers, framework);
      setExportData(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      handleExport();
    }
  }, [isOpen, framework]);

  const handleCopy = () => {
    if (!exportData) return;
    navigator.clipboard.writeText(exportData.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const getIframeSrcDoc = () => {
    if (!exportData) return "";

    let htmlBody = "";
    if (framework === "react-tailwind") {
      const code = exportData.code;
      const returnMatch = code.match(/return\s*\(\s*([\s\S]*?)\s*\);/);
      let bodyContent = returnMatch ? returnMatch[1] : code;

      bodyContent = bodyContent
        .replace(/className=/g, "class=")
        .replace(/onClick=\{[^}]*\}/g, "")
        .replace(/\{([^}]+)\}/g, "$1")
        .replace(/<lucide-react[^>]*>/g, "")
        .replace(/<\/lucide-react>/g, "")
        .replace(/\/\*[\s\S]*?\*\//g, "");

      htmlBody = bodyContent;
    } else {
      htmlBody = `${exportData.code}<style>${exportData.css || ""}</style>`;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <script src="https://cdn.tailwindcss.com"></script>
          <script>
            tailwind.config = {
              theme: {
                extend: {
                  colors: {
                    brand: '#2563EB',
                  }
                }
              }
            }
          </script>
          <style>
            body {
              background-color: #f8fafc;
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              padding: 20px;
              margin: 0;
            }
          </style>
        </head>
        <body>
          ${htmlBody}
        </body>
      </html>
    `;
  };

  return (
    <div
      id="export-modal-backdrop"
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fade-in"
    >
      <div
        id="export-modal-container"
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-scale-up"
      >
        {/* Header */}
        <div id="export-modal-header" className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Code size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                Lume Production-ready Code Exporter
              </h3>
              <p className="text-[10px] text-slate-400">
                Export complete design package with code, images, design system, and style guide.
              </p>
            </div>
          </div>
          <button
            id="close-export-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs bar */}
        <div id="export-modal-tabs-bar" className="px-4 py-2 bg-slate-950/20 border-b border-slate-800 shrink-0 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              id="export-framework-react"
              onClick={() => setFramework("react-tailwind")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                framework === "react-tailwind"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              React + Tailwind CSS
            </button>
            <button
              id="export-framework-html"
              onClick={() => setFramework("html-css")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                framework === "html-css"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              Pure HTML + CSS
            </button>
          </div>

          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
            <button
              id="preview-tab-code"
              onClick={() => setActivePreviewTab("code")}
              className={`px-3 py-1 rounded-md font-medium transition cursor-pointer flex items-center gap-1 ${
                activePreviewTab === "code"
                  ? "bg-slate-800 text-slate-100 shadow-sm"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <FileCode size={13} />
              <span>Clean Code</span>
            </button>
            <button
              id="preview-tab-sandbox"
              disabled={!exportData}
              onClick={() => setActivePreviewTab("preview")}
              className={`px-3 py-1 rounded-md font-medium transition cursor-pointer flex items-center gap-1 ${
                !exportData ? "opacity-40 cursor-not-allowed" : ""
              } ${
                activePreviewTab === "preview"
                  ? "bg-slate-800 text-slate-100 shadow-sm"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Play size={13} />
              <span>Interactive Preview</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div id="export-modal-content-area" className="flex-1 flex overflow-hidden">
          {isLoading ? (
            <div id="export-loading-state" className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
              <div className="relative flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <Sparkles className="absolute text-amber-400 animate-pulse" size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200">Compiling Design Canvas</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Analyzing layer dimensions, responsive groups, color hierarchy, and writing pristine code structures...
                </p>
              </div>
            </div>
          ) : exportData ? (
            <div className="flex-1 flex h-full overflow-hidden">
              {/* Main Panel */}
              <div className="flex-1 flex flex-col h-full bg-slate-950/20 overflow-hidden">
                {activePreviewTab === "code" ? (
                  <div id="code-view-pane" className="flex-1 relative overflow-hidden flex flex-col">
                    <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 z-10 shrink-0">
                      <div className="flex items-center gap-2">
                        <button
                          id="copy-code-btn"
                          onClick={handleCopy}
                          className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow transition"
                        >
                          {copied ? (
                            <>
                              <Check size={13} className="text-green-400" />
                              <span className="text-green-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>

                        <button
                          id="download-code-zip-btn"
                          onClick={handleDownloadCodeZip}
                          disabled={isExportingZip}
                          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow transition"
                          title="Download all code files as ZIP"
                        >
                          <FolderArchive size={13} />
                          <span>Download Code (.ZIP)</span>
                        </button>

                        <button
                          id="download-layout-image-btn"
                          onClick={handleExportLayoutImage}
                          className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow transition"
                          title="Export layout as PNG image"
                        >
                          <ImageIcon size={13} className="text-teal-400" />
                          <span>Export Layout PNG</span>
                        </button>
                      </div>

                      <button
                        id="download-full-package-btn"
                        onClick={handleDownloadFullPackage}
                        disabled={isExportingZip}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer shadow-lg transition"
                        title="Download complete package: Code + Design System + Style Guide + Layout Images"
                      >
                        <Download size={13} />
                        <span>Download Full Package (.ZIP)</span>
                      </button>
                    </div>

                    <pre className="flex-1 overflow-auto p-4 text-[11px] font-mono leading-relaxed bg-slate-950 text-slate-200 selection:bg-blue-600/30 selection:text-white">
                      <code>{exportData.code}</code>
                    </pre>
                  </div>
                ) : (
                  <div id="iframe-sandbox-pane" className="flex-1 bg-slate-100 p-4 overflow-hidden flex flex-col">
                    <iframe
                      id="export-sandbox-iframe"
                      title="Lume Sandbox"
                      srcDoc={getIframeSrcDoc()}
                      className="w-full h-full border border-slate-300 rounded-xl bg-white shadow-inner"
                      sandbox="allow-scripts"
                    />
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div id="export-notes-sidebar" className="w-80 border-l border-slate-800 bg-slate-900/50 p-4 space-y-4 overflow-y-auto flex flex-col shrink-0">
                {/* AI Refine Section */}
                <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl space-y-2.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400 block flex items-center gap-1.5">
                    <Sparkles size={13} /> AI Code Optimizer
                  </span>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Optimize code for clean structure, WCAG accessibility, and modular reusability.
                  </p>

                  <div className="space-y-1.5">
                    {[
                      { label: "WCAG 2.1 Accessibility", prompt: "Ensure WCAG 2.1 AA accessibility standards, aria-labels, semantic landmarks, and clean keyboard focus styling." },
                      { label: "Modular Components", prompt: "Extract UI components into clean, modular, re-usable React sub-components." },
                      { label: "Framer Motion Effects", prompt: "Add smooth entry animations and hover transitions using framer-motion." },
                    ].map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setRefinementPrompt(opt.prompt);
                          handleExport(opt.prompt);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-purple-950/40 hover:border-purple-500/50 border border-slate-800 text-[10px] font-semibold text-slate-300 hover:text-purple-200 transition cursor-pointer flex items-center justify-between"
                      >
                        <span>{opt.label}</span>
                        <Sparkles size={11} className="text-purple-400 opacity-60" />
                      </button>
                    ))}
                  </div>

                  <div className="pt-1 space-y-1.5">
                    <input
                      type="text"
                      placeholder="Custom instruction..."
                      value={refinementPrompt}
                      onChange={(e) => setRefinementPrompt(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-[11px] px-2.5 py-1.5 rounded-lg text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-purple-500/60"
                    />
                    <button
                      type="button"
                      onClick={() => handleExport(refinementPrompt)}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-purple-900/30"
                    >
                      <Sparkles size={12} />
                      <span>Refine Code with AI</span>
                    </button>
                  </div>
                </div>

                {/* Export Package Contents */}
                <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blue-400 block flex items-center gap-1">
                    <FolderArchive size={12} />
                    Full Package Contents
                  </span>
                  <div className="space-y-1.5 text-[10px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <Code size={11} className="text-green-400" />
                      <span>React/HTML source code</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ImageIcon size={11} className="text-teal-400" />
                      <span>Layout PNG images</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Palette size={11} className="text-purple-400" />
                      <span>Design system tokens (JSON)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen size={11} className="text-amber-400" />
                      <span>Style guide documentation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers size={11} className="text-blue-400" />
                      <span>Layer hierarchy structure</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileJson size={11} className="text-pink-400" />
                      <span>AI agent context file</span>
                    </div>
                  </div>
                </div>

                {/* Hand-off Rationale */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block flex items-center gap-1">
                    <FileText size={12} />
                    Hand-off Rationale
                  </span>
                  <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
                    <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                      {exportData.designerNotes}
                    </p>
                  </div>
                </div>

                {/* Suggested Packages */}
                {exportData.suggestedImports && exportData.suggestedImports.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-semibold block uppercase">
                      Recommended Packages
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {exportData.suggestedImports.map((pkg, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-950 border border-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] font-mono"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Deploy Tip */}
                <div className="mt-auto bg-blue-950/20 border border-blue-900/40 p-3 rounded-lg text-[10px] text-blue-300 leading-relaxed space-y-1">
                  <strong className="text-white block font-semibold">Instant Integration</strong>
                  Ready for copy-pasting directly into React + Tailwind projects!
                </div>
              </div>
            </div>
          ) : error ? (
            <div id="export-failed-state" className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
                <Code size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200 text-center">Export Generation Failed</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto text-center">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => handleExport()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition shadow-md"
              >
                Retry Compile
              </button>
            </div>
          ) : (
            <div id="export-failed-state" className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <Code size={40} />
              <p className="text-xs mt-2">Export compiling failed. Click change framework to retry.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
