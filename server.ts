import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

// Ensure Gemini API Key is available
const defaultApiKey = process.env.GEMINI_API_KEY;

// Initialize Google Gen AI
const defaultAi = defaultApiKey
  ? new GoogleGenAI({
      apiKey: defaultApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Helper to call generative AI with fallback to custom providers
async function callGenerativeAI(
  params: {
    model?: string;
    contents: any;
    config?: any;
    provider?: string;
    apiKey?: string;
    baseUrl?: string;
  },
  maxRetries = 2
) {
  // Route non-Gemini providers through OpenAI-compatible API
  const provider = params.provider || "google";
  const useOpenAI = provider !== "google";

  if (useOpenAI) {
    const openai = new OpenAI({
      apiKey: params.apiKey || "dummy-key",
      baseURL: params.baseUrl || "https://api.openai.com/v1",
    });

    const modelName = params.model || "gpt-5.6";
    const requestOptions: any = {
      model: modelName,
      messages: [{ role: "user", content: params.contents }],
    };

    if (params.config?.responseSchema) {
      requestOptions.response_format = { type: "json_object" };
      requestOptions.messages[0].content += `\n\nYou MUST return a JSON object that strictly conforms to this schema: ${JSON.stringify(params.config.responseSchema)}`;
    }

    let lastError: any = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
        }
        const response = await openai.chat.completions.create(requestOptions);
        const text = response.choices[0]?.message?.content;
        if (text) {
          return { text };
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[${provider}] Attempt ${attempt + 1} with model '${modelName}' failed:`, err?.message || err);
      }
    }
    throw lastError || new Error(`AI request failed after retries for provider '${provider}'.`);
  }

  // Default Gemini API flow
  const apiKeyToUse = params.apiKey || defaultApiKey;
  const ai = apiKeyToUse === defaultApiKey ? defaultAi : new GoogleGenAI({ apiKey: apiKeyToUse! });

  if (false) {
    throw new Error("Gemini API is not initialized. Please provide an API key.");
  }

  const primaryModel = params.model || "gemini-3.6-flash";
  const fallbackModels = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];
  const modelsToTry = [primaryModel, ...fallbackModels.filter((m) => m !== primaryModel)];

  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
        }
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini API] Attempt ${attempt + 1} with model '${model}' failed:`, err?.message || err);

        const msg = String(err?.message || "").toLowerCase();
        const status = err?.status || err?.code || err?.response?.status;
        const isTransient =
          status === 503 ||
          status === 429 ||
          status === 500 ||
          msg.includes("503") ||
          msg.includes("high demand") ||
          msg.includes("unavailable") ||
          msg.includes("overloaded") ||
          msg.includes("rate limit") ||
          msg.includes("resource_exhausted");

        if (!isTransient && attempt === 0) {
          break;
        }
      }
    }
  }

  throw lastError || new Error("Gemini API request failed after retries.");
}

function cleanAndParseJSON(rawText: string): any {
  if (!rawText) {
    throw new Error("Empty input for JSON parsing.");
  }
  let cleaned = rawText.trim();
  
  // Remove markdown code block fences if they are present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, "");
    cleaned = cleaned.replace(/```$/, "");
    cleaned = cleaned.trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch (err: any) {
    // Attempt aggressive recovery for truncated JSON or trailing commas
    try {
      // 1. First attempt to fix simple trailing commas in existing JSON
      const withNoTrailingCommas = cleaned
        .replace(/,(\s*[\]}])/g, "$1")
        .replace(/,(\s*)$/, "");
      try {
        return JSON.parse(withNoTrailingCommas);
      } catch (commaErr) {
        // Fall through to truncated recovery
      }

      // 2. Try truncated array/object recovery
      const recovered = recoverTruncatedJSON(cleaned);
      if (recovered) {
        return recovered;
      }
      
      // If we still can't parse it, throw original error
      throw err;
    } catch (recoveryErr) {
      console.error("[cleanAndParseJSON] Recovery failed. Original text length:", rawText.length, "Error:", err.message);
      console.error("[cleanAndParseJSON] Original raw text of failure:", rawText);
      throw err;
    }
  }
}

function recoverTruncatedJSON(text: string): any {
  let cleaned = text.trim();
  if (!cleaned) return null;

  // If it's already valid JSON, just return it parsed
  try {
    return JSON.parse(cleaned);
  } catch (e) {}

  // A robust character-by-character scanner to rebuild the truncated JSON
  let result = "";
  let inString = false;
  let escape = false;
  const stack: string[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (escape) {
      result += char;
      escape = false;
      continue;
    }

    if (char === "\\") {
      result += char;
      escape = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      result += char;
      continue;
    }

    if (inString) {
      result += char;
      continue;
    }

    if (char === "{") {
      stack.push("}");
      result += char;
      continue;
    }

    if (char === "[") {
      stack.push("]");
      result += char;
      continue;
    }

    if (char === "}") {
      if (stack.length > 0 && stack[stack.length - 1] === "}") {
        stack.pop();
      }
      result += char;
      continue;
    }

    if (char === "]") {
      if (stack.length > 0 && stack[stack.length - 1] === "]") {
        stack.pop();
      }
      result += char;
      continue;
    }

    result += char;
  }

  // If we were inside a string when truncated, close the string!
  if (inString) {
    result += '"';
  }

  // Clean up trailing commas, colons, or incomplete properties at the end of the reconstructed string
  let temp = result.trim();
  
  let changed = true;
  while (changed) {
    changed = false;
    const oldLength = temp.length;

    // Strip trailing whitespace, commas, colons
    temp = temp.replace(/[\s,:]+$/, "");

    // Strip trailing incomplete keys/values or properties
    temp = temp.replace(/,\s*"[^"]*"\s*$/, "");
    temp = temp.replace(/"[^"]*"\s*$/, "");

    if (temp.length !== oldLength) {
      changed = true;
    }
  }

  // Close any remaining opened objects/arrays on the stack in reverse order
  const localStack = [...stack];
  while (localStack.length > 0) {
    const closingChar = localStack.pop();
    temp = temp.trim().replace(/,$/, "");
    temp += closingChar;
  }

  try {
    const parsed = JSON.parse(temp);
    console.log("[JSON Advanced Recovery] Successfully repaired truncated JSON.");
    return parsed;
  } catch (err: any) {
    console.warn("[JSON Advanced Recovery] Advanced scanner candidate failed to parse:", err.message);
    // Fallback to simpler substring-based recovery if the advanced scanner fails
    return fallbackSimpleRecovery(cleaned);
  }
}

function fallbackSimpleRecovery(cleaned: string): any {
  if (cleaned.startsWith("[")) {
    let lastCloseBrace = cleaned.lastIndexOf("}");
    while (lastCloseBrace > 0) {
      const candidate = cleaned.substring(0, lastCloseBrace + 1) + "\n]";
      try {
        const withNoCommas = candidate.replace(/,(\s*[\]}])/g, "$1").replace(/,(\s*)$/, "");
        return JSON.parse(withNoCommas);
      } catch (e) {}
      lastCloseBrace = cleaned.lastIndexOf("}", lastCloseBrace - 1);
    }
  }
  return null;
}

// Guarantee a complete, fully-built layout: drop empty frames, repair orphaned
// children, and order layers so frames render first followed by their contents.
function repairGeneratedLayout(rawLayers: any[]): any[] {
  if (!Array.isArray(rawLayers) || rawLayers.length === 0) return [];

  const layers = rawLayers.filter((l) => l && typeof l === "object" && l.id && l.type);

  // Count children per parent so empty (incomplete) frames can be removed
  const childrenCount = new Map<string, number>();
  for (const l of layers) {
    if (l.parentId) {
      childrenCount.set(l.parentId, (childrenCount.get(l.parentId) || 0) + 1);
    }
  }

  // Frames with zero children are incomplete screens — drop them along with any
  // stray layers still pointing at them
  const emptyFrames = new Set(
    layers.filter((l) => l.type === "frame" && (childrenCount.get(l.id) || 0) === 0).map((l) => l.id)
  );

  const cleaned = layers.filter((l) => {
    if (l.type === "frame" && emptyFrames.has(l.id)) return false;
    if (l.parentId && emptyFrames.has(l.parentId)) return false;
    return true;
  });

  // Re-parent orphaned children to the canvas instead of losing them
  const survivingIds = new Set(cleaned.map((l) => l.id));
  const reparented = cleaned.map((l) => {
    if (l.parentId && !survivingIds.has(l.parentId)) {
      const { parentId, ...rest } = l;
      return rest;
    }
    return l;
  });

  // Order: frames first, then shapes, then text, so the canvas draws backgrounds
  // before foreground content
  const order: Record<string, number> = { frame: 0, rect: 1, circle: 2, text: 3 };
  return reparented.sort((a, b) => (order[a.type] ?? 4) - (order[b.type] ?? 4));
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json({ limit: "10mb" }));

  // Helper check for API availability
  const checkAI = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (false) {
      res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in the Secrets panel.",
      });
      return;
    }
    next();
  };

  // 1. Generate Vector Design Layers
  app.post("/api/ai/generate-layer", checkAI, async (req, res) => {
    const { prompt, canvasWidth = 1000, canvasHeight = 600, provider, model, apiKey, baseUrl } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Prompt is required" });
      return;
    }

    try {
      const response = await callGenerativeAI({
        model: model || "gemini-3.6-flash",
        provider,
        apiKey,
        baseUrl,
        contents: `You are Lume's Principal Product Designer AI agent — an elite, award-winning senior UI/UX designer with 15+ years shipping apps that users love. Generate 5 COMPLETE mobile app screens for: "${prompt}"

═══════════════════════════════════════════════════
DESIGN QUALITY DIRECTIVE — YOU MUST FOLLOW EVERY RULE:
═══════════════════════════════════════════════════
1. VISUAL HIERARCHY: Every screen needs one clear focal point. Titles > 18px bold, body 13-15px, labels/captions 10-12px with muted (#64748B) color. Never let secondary text compete with primary CTAs.
2. SPACING DISCIPLINE: Use a strict 4px/8px grid. Consistent gutters (16px), consistent card padding (16px), consistent gaps between elements (12-16px). No orphaned elements, no uneven margins.
3. COLOR SYSTEM: Derive a cohesive palette from the product theme. 1 primary action color, 1-2 accents max, neutral grays (#F8FAFC / #FFFFFF surfaces, #0F172A text, #64748B muted). Use soft tints (e.g. #EFF6FF) for chips/backgrounds. Maintain 4.5:1 text contrast (WCAG AA).
4. REALISM: Text content must read like a real product (real amounts, real product names, real dates). Every card is a self-contained surface with fill, shadow implied by stacked elements, and clear content.
5. COMPONENT DEPTH: Use status bars, avatar groups, category chips, badges, quantity steppers, price rows, progress bars, toggle pills, segmented controls — never flat empty rectangles. Every frame must look professionally designed top-to-bottom with ZERO dead space.
6. SHAPE & STYLE: borderRadius 12-20 for cards, 8-12 for buttons/chips, 999 for pills/avatars. Buttons get consistent heights (48px primary). No oversized empty gaps; balance white space purposefully.
7. Every screen structure below is a MINIMUM bar — enrich each with more detail where the theme calls for it.

RULES - FOLLOW EXACTLY:
1. You MUST create exactly 5 frame elements (the main screens). NO MORE, NO LESS.
2. Each frame MUST be fully complete with 20+ child elements inside it (status bar + header + full content sections + bottom nav).
3. Frame positions with 400px gap: x:50, x:450, x:850, x:1250, x:1650. All start at y:50.
4. Each frame width: 380px. Height: varies 900-1400px based on content.
5. ALL frames MUST have fill:"white" (#FFFFFF).
6. EVERY child element MUST have a parentId matching its parent frame's id.
7. Do NOT leave any frame empty or partially done. ALL 5 must be equally detailed.
8. Every screen is a FULL mobile app screen: status bar at the very top, app header, a completely populated content area that fills the frame top-to-bottom with NO empty strips or dead zones, and a bottom navigation bar with 4-5 labeled icons at the bottom.
9. Place every child element INSIDE its parent frame's bounds (x >= frame.x, y >= frame.y, x + width <= frame.x + frame.width, y + height <= frame.y + frame.height) so nothing overflows the edges and the screen looks fully built.

SCREEN STRUCTURE (example for e-commerce - adapt to user's request):
- Screen 1 (Home): status bar, header with logo + avatar, search bar, hero banner, category chips (4-5), product grid (4-6 items with image blocks, name, price, rating), bottom nav
- Screen 2 (Product Detail): image gallery, title, price, rating stars + review count, description, color/size selector pills, add to cart button, reviews section
- Screen 3 (Cart): cart items (3-4 with image, name, price, quantity stepper, remove), subtotal, promo code input, tax row, checkout button
- Screen 4 (Profile): avatar, name, stats row, order history list (3-4 items with status badges), settings menu items with icons
- Screen 5 (Search/Category): search results grid, filter chips, sort dropdown, product cards with ratings

LAYER FORMAT:
Each element needs: id, type(frame/rect/circle/text), name, x, y, width, height, fill, parentId (for children), opacity:1
Text elements also need: text, fontSize, fontWeight, color
Frames need: stroke:"#E2E8F0", strokeWidth:1, borderRadius:20

Return a flat JSON array of ALL layers. Start with 5 frame elements first, then all their children.`,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
          maxOutputTokens: 16384,
          responseSchema: {
            type: Type.ARRAY,
            description: "List of vector layers representing the generated UI hierarchy",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "A unique random string ID for the element" },
                type: { type: Type.STRING, description: "Must be 'frame', 'rect', 'circle', or 'text'" },
                name: { type: Type.STRING, description: "Descriptive name for the layer, e.g., 'CTA Button Container'" },
                x: { type: Type.NUMBER, description: "X coordinate relative to canvas" },
                y: { type: Type.NUMBER, description: "Y coordinate relative to canvas" },
                width: { type: Type.NUMBER, description: "Width in pixels" },
                height: { type: Type.NUMBER, description: "Height in pixels" },
                fill: { type: Type.STRING, description: "Hex color code (e.g., '#3B82F6') or 'transparent'" },
                stroke: { type: Type.STRING, description: "Hex color border/stroke, or 'none' (e.g., '#E5E7EB')" },
                strokeWidth: { type: Type.NUMBER, description: "Stroke width in pixels (typically 0, 1, or 2)" },
                borderRadius: { type: Type.NUMBER, description: "Border radius in pixels for frame or rect (e.g., 8, 12, 16)" },
                opacity: { type: Type.NUMBER, description: "Opacity from 0.0 to 1.0" },
                text: { type: Type.STRING, description: "Text content. ONLY provide if type is 'text'." },
                fontSize: { type: Type.NUMBER, description: "Font size in pixels (e.g. 14, 16, 24, 32). ONLY for text." },
                fontWeight: { type: Type.STRING, description: "Font weight (e.g. 'normal', 'medium', 'bold', 'semibold'). ONLY for text." },
                color: { type: Type.STRING, description: "Hex text color code (e.g. '#1F2937', '#FFFFFF'). ONLY for text." },
                textAlign: { type: Type.STRING, description: "Text alignment: 'left', 'center', 'right'. ONLY for text." },
                parentId: { type: Type.STRING, description: "ID of the parent frame, if nested inside a frame." },
                imageUrl: { type: Type.STRING, description: "Optional image stock background/texture URL." },
              },
              required: ["id", "type", "name", "x", "y", "width", "height"],
            },
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from AI model.");
      }

      const rawLayers = cleanAndParseJSON(text);

      // Guarantee a complete, fully-built layout: drop empty frames, repair
      // orphaned children, and order layers for correct render order
      const repairedLayers = repairGeneratedLayout(rawLayers);

      // Post-process to guarantee crisp artboard frame backgrounds & high text contrast
      const layers = repairedLayers.map((l: any) => {
        if (l.type === "frame") {
          return {
            ...l,
            fill: "#FFFFFF",
            stroke: l.stroke && l.stroke !== "none" ? l.stroke : "#E2E8F0",
            strokeWidth: l.strokeWidth || 1,
            borderRadius: l.borderRadius || 24,
          };
        }
        if (l.type === "text") {
          // If text color is missing or too light/white on transparent/white background, make it high-contrast dark
          const isWhiteOrInvisible = !l.color || l.color.toLowerCase() === "#ffffff" || l.color.toLowerCase() === "#fff";
          if (isWhiteOrInvisible && (!l.parentId || l.fill === "transparent")) {
            return {
              ...l,
              color: "#0F172A",
            };
          }
        }
        return l;
      });

      res.json({ layers });
    } catch (error: any) {
      console.error("AI Layer Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate design layers." });
    }
  });

  // 2. AI Copywriter Suggestions
  app.post("/api/ai/suggest-copy", checkAI, async (req, res) => {
    const { text, tone = "persuasive", context = "CTA Button", provider, model, apiKey, baseUrl } = req.body;

    if (!text) {
      res.status(400).json({ error: "Text is required to suggest copy" });
      return;
    }

    try {
      const response = await callGenerativeAI({
        model: model || "gemini-3.6-flash",
        provider,
        apiKey,
        baseUrl,
        contents: `You are a micro-copy and UX copywriter. Review the text: "${text}" currently used for a "${context}".
Generate 4 alternative copywriting suggestions in a tone that is "${tone}".
Make them engaging, brief, and highly conversion-focused, keeping the exact length requirements of a standard UI.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 4 distinct UX copy suggestions",
              },
              explanation: {
                type: Type.STRING,
                description: "A short, 1-sentence tip on why these alternatives perform better.",
              },
            },
            required: ["suggestions", "explanation"],
          },
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("No response text from model");
      }
      res.json(cleanAndParseJSON(resultText));
    } catch (error: any) {
      console.error("AI Copywriter Error:", error);
      res.status(500).json({ error: error.message || "Failed to suggest copywriting alternatives." });
    }
  });

  // 3. AI Color Palette Synthesizer
  app.post("/api/ai/generate-palette", checkAI, async (req, res) => {
    const { prompt, provider, model, apiKey, baseUrl } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Prompt is required" });
      return;
    }

    try {
      const response = await callGenerativeAI({
        model: model || "gemini-3.6-flash",
        provider,
        apiKey,
        baseUrl,
        contents: `You are an elite Lead UI/UX Color Architect & Design System Engineer. Create a professional, highly cohesive 6-color palette and design system foundation inspired by the theme: "${prompt}".
Analyze the best practices of Figma and Google Stitch. Provide color hexes that are visually stunning, perfectly balanced, and compliant with modern UI guidelines (WCAG AA). 
Label each color with a standard designer name (e.g. "Primary Action", "App Background", "Card Surface", "Deep Text", "Muted Outline", "Highlight Interactive").
Ensure the combination feels like a complete premium design sheet.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              themeName: { type: Type.STRING },
              colors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hex: { type: Type.STRING, description: "6-digit Hex code starting with #" },
                    name: { type: Type.STRING, description: "Designer friendly name" },
                    role: { type: Type.STRING, description: "E.g., 'primary', 'secondary', 'bg', 'text', 'accent'" },
                  },
                  required: ["hex", "name", "role"],
                },
              },
              description: { type: Type.STRING, description: "A brief designer rationale for this combination" },
            },
            required: ["themeName", "colors", "description"],
          },
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("No response text from model");
      }
      res.json(cleanAndParseJSON(resultText));
    } catch (error: any) {
      console.error("AI Palette Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate color palette." });
    }
  });

  // 4. Clean Production-ready Code Exporter (React + Tailwind and Pure HTML/CSS)
  app.post("/api/ai/export-code", checkAI, async (req, res) => {
    const { layers, framework = "react-tailwind", refinePrompt, provider, model, apiKey, baseUrl } = req.body;

    if (!layers || !Array.isArray(layers)) {
      res.status(400).json({ error: "Layers array is required for code export" });
      return;
    }

    try {
      // Compress layers to significantly reduce prompt token footprint and prevent timeout errors
      const cleanedLayers = (layers || []).map((l: any) => {
        const clean: any = {
          type: l.type,
          name: l.name,
          x: Math.round(l.x),
          y: Math.round(l.y),
          width: Math.round(l.width),
          height: Math.round(l.height),
        };
        if (l.id) clean.id = l.id;
        if (l.fill && l.fill !== "transparent") clean.fill = l.fill;
        if (l.stroke && l.stroke !== "none") clean.stroke = l.stroke;
        if (l.strokeWidth) clean.strokeWidth = l.strokeWidth;
        if (l.borderRadius) clean.borderRadius = l.borderRadius;
        if (l.opacity !== undefined && l.opacity !== 1) clean.opacity = l.opacity;
        if (l.text) clean.text = l.text;
        if (l.fontSize) clean.fontSize = l.fontSize;
        if (l.fontWeight && l.fontWeight !== "normal") clean.fontWeight = l.fontWeight;
        if (l.color) clean.color = l.color;
        if (l.textAlign && l.textAlign !== "left") clean.textAlign = l.textAlign;
        if (l.parentId) clean.parentId = l.parentId;
        if (l.imageUrl) clean.imageUrl = l.imageUrl;
        return clean;
      });

      const jsonStructure = JSON.stringify(cleanedLayers, null, 2);
      const customInstruction = refinePrompt ? `\nUSER REFINEMENT INSTRUCTION: ${refinePrompt}\nStrictly apply this instruction to the generated code!` : "";

      const promptText = `Convert the following list of vector UI elements from a professional UX design tool into high-fidelity, clean, production-ready web code.
The format requested is: ${framework === "react-tailwind" ? "React Functional Component styled with Tailwind CSS" : "HTML styled with custom CSS"}.
${customInstruction}

Design Layer Structure:
${jsonStructure}

Important Guidelines:
1. Reinterpret coordinate layouts into elegant, clean responsive flexbox/grid structures, or nested components. Do not output absolute pixel positions for everything unless required for overlays; use modern standard CSS/Tailwind flex, grids, gaps, padding, and alignment to make it responsive!
2. Ensure accessibility: use proper semantic HTML tags (<header>, <main>, <nav>, <article>, <section>, <footer>), WCAG compliant color contrast, aria-labels for buttons/inputs, and focus rings.
3. Keep the markup clean, robust, semantic, performance-optimized, and modular.
4. Output two parts:
   a) Fully functioning, clean code.
   b) A short "Designer notes & implementation guide" detailing how the responsive translation was handled, accessibility features added, and recommended packages (like lucide-react, motion).
   
Return the response in a structured JSON containing the generated code block and the guides.`;

      const response = await callGenerativeAI({
        model: model || "gemini-3.6-flash",
        provider,
        apiKey,
        baseUrl,
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              code: { type: Type.STRING, description: "The full, ready-to-copy code (React/Tailwind or HTML/CSS)" },
              css: { type: Type.STRING, description: "Any separate custom CSS required (leave blank if Tailwind covers it all)" },
              designerNotes: { type: Type.STRING, description: "A summary of how the layout was converted to responsive structures, accessibility features, and layout tips." },
              suggestedImports: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Libraries to import (e.g. lucide-react, motion)" },
            },
            required: ["code", "designerNotes"],
          },
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("No code output text from model");
      }
      res.json(cleanAndParseJSON(resultText));
    } catch (error: any) {
      console.error("AI Code Export Error:", error);
      res.status(500).json({ error: error.message || "Failed to compile layers to code." });
    }
  });

  // 5. AI Optimal Page Layout Suggestions
  app.post("/api/ai/suggest-layout", checkAI, async (req, res) => {
    const { goal = "Fintech Liquidity Suite", targetDevice = "mobile", contentFocus = "conversion", refinePrompt = "", provider, model, apiKey, baseUrl } = req.body;

    try {
      const extraRefine = refinePrompt ? `\nUSER SPECIFIC REFINEMENT: "${refinePrompt}". Incorporate this into the suggestions!` : "";
      const promptText = `You are a Lead UI/UX Systems Architect, Accessibility Specialist, and Figma/Google Stitch Expert.
Generate 3 distinct, highly optimized page layout architecture suggestions for the goal: "${goal}".
Target Viewport: ${targetDevice}. UX Optimization Focus: ${contentFocus}.${extraRefine}

For each layout suggestion, evaluate:
1. Visual Hierarchy: Strategic contrast, typographic scaling, and focal points perfectly positioned.
2. Zero Empty Space: Dense, rich information architecture with mathematically perfect padding and no gaping white spaces.
3. User Flow: F-pattern or Z-pattern eye tracking, friction-free CTAs, progressive disclosure.
4. Accessibility (WCAG 2.1 AA): Touch target size >= 44px, >= 4.5:1 text contrast ratio, clear section landmark headings.

Each suggestion MUST include a complete array of 20-40 highly detailed vector layers (type: 'frame', 'rect', 'circle', 'text') centered at x: 50, y: 50 representing the artboard layout. Ensure rich sub-components (chips, badges, nested cards) are present to fill space beautifully. Crucially, set 'parentId' for child elements!

Return JSON with an array 'suggestions' of 3 layout objects.`;

      const response = await callGenerativeAI({
        model: model || "gemini-3.6-flash",
        provider,
        apiKey,
        baseUrl,
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING, description: "Layout name, e.g. 'Hero-Dominant Conversion Flow'" },
                    subtitle: { type: Type.STRING, description: "1-sentence overview" },
                    category: { type: Type.STRING, description: "E.g., 'Conversion First', 'Data Focused', 'Guided Step'" },
                    hierarchyExplanation: { type: Type.STRING, description: "Detailed visual hierarchy rationale" },
                    userFlowExplanation: { type: Type.STRING, description: "Detailed user flow rationale" },
                    accessibilityScore: { type: Type.NUMBER, description: "Accessibility score percentage (e.g. 98)" },
                    accessibilityNotes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 bullet notes on WCAG compliance" },
                    keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                    layers: {
                      type: Type.ARRAY,
                      description: "Vector layers forming the design artboard",
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          type: { type: Type.STRING },
                          name: { type: Type.STRING },
                          x: { type: Type.NUMBER },
                          y: { type: Type.NUMBER },
                          width: { type: Type.NUMBER },
                          height: { type: Type.NUMBER },
                          fill: { type: Type.STRING },
                          stroke: { type: Type.STRING },
                          strokeWidth: { type: Type.NUMBER },
                          borderRadius: { type: Type.NUMBER },
                          opacity: { type: Type.NUMBER },
                          text: { type: Type.STRING },
                          fontSize: { type: Type.NUMBER },
                          fontWeight: { type: Type.STRING },
                          color: { type: Type.STRING },
                          parentId: { type: Type.STRING },
                          imageUrl: { type: Type.STRING },
                        },
                        required: ["id", "type", "name", "x", "y", "width", "height"],
                      },
                    },
                  },
                  required: ["id", "title", "subtitle", "category", "hierarchyExplanation", "userFlowExplanation", "accessibilityScore", "accessibilityNotes", "layers"],
                },
              },
            },
            required: ["suggestions"],
          },
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("No response from Gemini API.");
      }
      res.json(cleanAndParseJSON(resultText));
    } catch (error: any) {
      console.error("AI Layout Suggestions Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate layout suggestions." });
    }
  });

  // Vite development middleware vs Static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start fullstack server:", err);
});
