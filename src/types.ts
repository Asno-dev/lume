export type LayerType = "frame" | "rect" | "circle" | "text";

export interface VectorLayer {
  id: string;
  type: LayerType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string; // Hex color code or transparent
  stroke?: string; // Hex border color
  strokeWidth?: number; // Border thickness
  borderRadius?: number; // Corner rounding
  opacity: number; // 0 to 1
  
  // Text specific properties
  text?: string;
  fontSize?: number;
  fontWeight?: "normal" | "medium" | "semibold" | "bold";
  color?: string; // Hex text color
  textAlign?: "left" | "center" | "right";
  fontFamily?: string;
  
  // Relationship
  parentId?: string; // For grouping/frames
  imageUrl?: string; // Optional image fill URL
}

export type ToolMode = "select" | "frame" | "rect" | "circle" | "text" | "pan";

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface ColorSwatch {
  hex: string;
  name: string;
  role: string;
}

export interface AISuggestion {
  suggestions: string[];
  explanation: string;
}

export interface AIPalette {
  themeName: string;
  colors: ColorSwatch[];
  description: string;
}

export interface AICodeExport {
  code: string;
  css?: string;
  designerNotes: string;
  suggestedImports?: string[];
}
