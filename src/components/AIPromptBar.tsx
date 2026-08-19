import React, { useState, useRef, useEffect } from "react";
import {
  ArrowUp, Square, Plus, X, ChevronRight, ChevronLeft,
  ChevronDown, Check, Cpu, FileText, LayoutGrid,
} from "lucide-react";
import { VectorLayer } from "../types";
import { AI_PROVIDERS, AIProvider, getProviderById } from "../data/aiProviders";

// Design System SVG Icon Components
const PrimerIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#24292e" />
    <path d="M12 5C8.13 5 5 8.13 5 12C5 15.1 7.01 17.72 9.79 18.65C10.14 18.71 10.27 18.5 10.27 18.31C10.27 18.15 10.26 17.72 10.26 17.15C8.31 17.57 7.9 16.21 7.9 16.21C7.58 15.4 7.11 15.18 7.11 15.18C6.47 14.74 7.16 14.75 7.16 14.75C7.87 14.8 8.24 15.48 8.24 15.48C8.87 16.55 9.88 16.24 10.28 16.06C10.34 15.6 10.53 15.29 10.73 15.11C9.18 14.94 7.54 14.34 7.54 11.66C7.54 10.9 7.81 10.28 8.26 9.8C8.19 9.62 7.95 8.91 8.33 7.95C8.33 7.95 8.92 7.76 10.25 8.66C10.81 8.5 11.41 8.42 12 8.42C12.59 8.42 13.19 8.5 13.75 8.66C15.08 7.76 15.67 7.95 15.67 7.95C16.05 8.91 15.81 9.62 15.74 9.8C16.19 10.28 16.46 10.9 16.46 11.66C16.46 14.35 14.82 14.94 13.27 15.11C13.52 15.33 13.74 15.76 13.74 16.43C13.74 17.4 13.73 18.18 13.73 18.42C13.73 18.61 13.86 18.83 14.21 18.76C16.99 17.83 19 15.2 19 12C19 8.13 15.87 5 12 5Z" fill="#ffffff" />
  </svg>
);
const CarbonIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#0f62fe" />
    <circle cx="12" cy="12" r="6" fill="#ffffff" />
    <rect x="11" y="11" width="2" height="2" fill="#0f62fe" />
  </svg>
);
const MaterialIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="12" fill="#6750A4" />
    <path d="M12 4L4 12l8 8 8-8-8-8z" fill="#ffffff" opacity="0.3" />
    <circle cx="12" cy="12" r="4" fill="#ffffff" />
  </svg>
);
const FluentIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect x="3" y="3" width="8" height="8" rx="1.5" fill="#F25022" />
    <rect x="13" y="3" width="8" height="8" rx="1.5" fill="#7FBA00" />
    <rect x="3" y="13" width="8" height="8" rx="1.5" fill="#00A4EF" />
    <rect x="13" y="13" width="8" height="8" rx="1.5" fill="#FFB900" />
  </svg>
);
const ShadcnIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#09090b" />
    <line x1="4" y1="20" x2="20" y2="4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <line x1="4" y1="12" x2="12" y2="4" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const AntDesignIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#1677FF" />
    <path d="M12 4L4 18h16L12 4z" fill="#ffffff" />
    <circle cx="12" cy="13" r="3" fill="#1677FF" />
  </svg>
);
const ChakraIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#319795" />
    <circle cx="12" cy="12" r="6" stroke="#ffffff" strokeWidth="2.5" fill="none" />
    <circle cx="12" cy="12" r="2" fill="#ffffff" />
  </svg>
);
const TailwindIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#0F172A" />
    <path d="M6.5 11c.8-1.7 2.4-2.5 4.8-2.5 3.6 0 4.8 2.5 6.4 2.5 1.1 0 2.2-.4 3.3-1.3-.8 1.7-2.4 2.5-4.8 2.5-3.6 0-4.8-2.5-6.4-2.5-1.1 0-2.2.4-3.3 1.3z" fill="#38BDF8" />
  </svg>
);
const BaseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#1e1e1e" />
    <path d="M4 4h16v16H4V4z" stroke="#888" strokeWidth="1" />
    <path d="M4 20L20 4" stroke="#888" strokeWidth="1" />
  </svg>
);
const MonoIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#000000" />
    <rect x="4" y="4" width="16" height="16" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 2" fill="none" />
  </svg>
);
const CosmicIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs><linearGradient id="cosmicGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8A2387" /><stop offset="50%" stopColor="#E94057" /><stop offset="100%" stopColor="#F27121" /></linearGradient></defs>
    <rect width="24" height="24" rx="4" fill="url(#cosmicGrad)" />
  </svg>
);
const SoftPopIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs><linearGradient id="softPopGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#00F2FE" /><stop offset="100%" stopColor="#4FACFE" /></linearGradient></defs>
    <rect width="24" height="24" rx="4" fill="url(#softPopGrad)" />
  </svg>
);
const NeoBrutalismIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="0" fill="#FFDE47" stroke="#000000" strokeWidth="2" />
    <rect x="4" y="4" width="8" height="8" fill="#387ADF" stroke="#000000" strokeWidth="1.5" />
  </svg>
);
const VintagePaperIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#F4EAE0" />
    <rect x="4" y="4" width="16" height="16" rx="2" fill="#E4D0D0" />
  </svg>
);
const ModernMinimalIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#18181B" />
    <circle cx="12" cy="12" r="5" fill="#3F3F46" />
  </svg>
);
const BubblegumIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs><linearGradient id="bubbleGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#FF85B3" /><stop offset="100%" stopColor="#FFC1E3" /></linearGradient></defs>
    <rect width="24" height="24" rx="4" fill="url(#bubbleGrad)" />
  </svg>
);
const VioletBloomIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs><linearGradient id="violetGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#7F00FF" /><stop offset="100%" stopColor="#E100FF" /></linearGradient></defs>
    <rect width="24" height="24" rx="4" fill="url(#violetGrad)" />
  </svg>
);
const DoomIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="24" height="24" rx="4" fill="#2B0000" />
    <polygon points="12,4 4,16 20,16" fill="#FF0000" />
  </svg>
);

export interface DesignSystemItem {
  id: string;
  name: string;
  Logo: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const DESIGN_SYSTEMS: { examples: DesignSystemItem[]; legacy: DesignSystemItem[] } = {
  examples: [
    { id: 'primer', name: 'Primer', Logo: PrimerIcon },
    { id: 'carbon', name: 'Carbon', Logo: CarbonIcon },
    { id: 'material-3', name: 'Material 3', Logo: MaterialIcon },
    { id: 'fluent-ui', name: 'Fluent UI', Logo: FluentIcon },
    { id: 'shadcn-ui', name: 'shadcn/ui', Logo: ShadcnIcon },
    { id: 'ant-design', name: 'Ant Design', Logo: AntDesignIcon },
    { id: 'chakra-ui', name: 'Chakra UI', Logo: ChakraIcon },
    { id: 'tailwind-ui', name: 'Tailwind UI', Logo: TailwindIcon },
  ],
  legacy: [
    { id: 'base', name: 'Base', Logo: BaseIcon },
    { id: 'mono', name: 'Mono', Logo: MonoIcon },
    { id: 'cosmic-night', name: 'Cosmic Night', Logo: CosmicIcon },
    { id: 'soft-pop', name: 'Soft Pop', Logo: SoftPopIcon },
    { id: 'neo-brutalism', name: 'Neo Brutalism', Logo: NeoBrutalismIcon },
    { id: 'vintage-paper', name: 'Vintage Paper', Logo: VintagePaperIcon },
    { id: 'modern-minimal', name: 'Modern Minimal', Logo: ModernMinimalIcon },
    { id: 'bubblegum', name: 'Bubblegum', Logo: BubblegumIcon },
    { id: 'violet-bloom', name: 'Violet Bloom', Logo: VioletBloomIcon },
    { id: 'doom-64', name: 'Doom 64', Logo: DoomIcon },
  ]
};

const DESIGN_SYSTEM_THEMES = [
  { id: "dark", label: "Dark (Obsidian)", accent: "#7053ff", colors: { bg: "#0f1115", surface: "#161920", card: "#202430", text: "#e3e6ed", muted: "#8b949e", accent: "#7053ff", border: "#262c3a" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "light", label: "Light (Nord)", accent: "#5e81ac", colors: { bg: "#f8f9fa", surface: "#f1f3f5", card: "#e9ecef", text: "#2e3440", muted: "#5c6370", accent: "#5e81ac", border: "#dee2e6" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "gray", label: "Gray (Carbon)", accent: "#7053ff", colors: { bg: "#2a2a2a", surface: "#333333", card: "#3a3a3a", text: "#e0e0e0", muted: "#aaaaaa", accent: "#7053ff", border: "#444444" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "cream", label: "Cream (Rose)", accent: "#ec4899", colors: { bg: "#fdf6f0", surface: "#f5ede4", card: "#ede3d8", text: "#4a2c2c", muted: "#9c6e6e", accent: "#ec4899", border: "#ebd1d1" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "neon", label: "Neon Cyberpunk", accent: "#00f0ff", colors: { bg: "#0a0a0f", surface: "#111118", card: "#1a1a28", text: "#e0e0ff", muted: "#6666aa", accent: "#00f0ff", border: "#2a2a40" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "earth", label: "Earthy Organic", accent: "#c2703e", colors: { bg: "#f5f0e6", surface: "#ebe4d6", card: "#e0d8c8", text: "#3a3630", muted: "#8a8680", accent: "#c2703e", border: "#d8d4cc" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "pastel", label: "Pastel Soft", accent: "#a78bfa", colors: { bg: "#faf5ff", surface: "#f3e8ff", card: "#ede9fe", text: "#3b1f6e", muted: "#9a8abf", accent: "#a78bfa", border: "#ddd6fe" }, fonts: { title: "Outfit", body: "Inter" } },
  { id: "sunset", label: "Sunset Warmth", accent: "#f97316", colors: { bg: "#1c1410", surface: "#2a1f18", card: "#3a2c20", text: "#fde8d0", muted: "#b89a7a", accent: "#f97316", border: "#4a3828" }, fonts: { title: "Outfit", body: "Inter" } },
];

const LAYOUT_PRESETS = [
  { label: "Fintech Suite", prompt: "Fintech wealth management mobile app with wallet, analytics, transactions, send money, and profile screens" },
  { label: "Medical Clinic & Telehealth", prompt: "Telehealth medical app with appointments, doctor booking, consultation, prescriptions, and patient profile" },
  { label: "AI Developer Console", prompt: "AI SaaS developer console with dashboard, API keys, model playground, billing, and team settings" },
  { label: "Crypto DeFi Staking", prompt: "Web3 crypto staking platform with portfolio, staking pools, swap, rewards history, and wallet settings" },
  { label: "Luxury Travel Resort", prompt: "Luxury hotel booking app with resort discovery, room details, booking, itinerary, and guest profile" },
  { label: "E-Commerce Marketplace", prompt: "E-commerce shopping app with home products, product detail, cart, checkout, and order tracking" },
  { label: "Social Media Dashboard", prompt: "Social media analytics dashboard with overview metrics, post scheduler, audience insights, content performance, and settings" },
  { label: "Fitness & Wellness Tracker", prompt: "Fitness tracking app with workout summary, exercise library, active workout, nutrition logger, and progress charts" },
];

export interface UploadedFile {
  name: string;
  type: string;
  url: string;
  data: string;
}

interface AIPromptBarProps {
  onAddPreset: (layers: VectorLayer[], dropCoords?: { x: number; y: number }, keepOriginalCoords?: boolean) => void;
  setViewport: React.Dispatch<React.SetStateAction<{ x: number; y: number; zoom: number }>>;
  existingLayersCount: number;
  layers: VectorLayer[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  selectedDesignSystem: DesignSystemItem | null;
  setSelectedDesignSystem: (ds: DesignSystemItem | null) => void;
  onTitleGenerated?: (title: string) => void;
}

export default function AIPromptBar({
  onAddPreset, setViewport, existingLayersCount, layers, selectedId, setSelectedId,
  selectedDesignSystem, setSelectedDesignSystem, onTitleGenerated,
}: AIPromptBarProps) {
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentEditableRef = useRef<HTMLDivElement>(null);

  // AI Provider/Model selection (workflow-style two-panel dropdown)
  const [providerMenuOpen, setProviderMenuOpen] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState(() => localStorage.getItem("designDraft-provider") || "gemini");
  const [selectedModelId, setSelectedModelId] = useState(() => localStorage.getItem("designDraft-model") || "gemini-3.6-flash");
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(`designDraft-apiKey-${selectedProviderId}`) || "");
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem(`designDraft-baseUrl-${selectedProviderId}`) || "");
  const [apiKeyDraft, setApiKeyDraft] = useState(apiKey);

  // + Menu state
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  // Design system panel state
  const [showDesignSystem, setShowDesignSystem] = useState(false);
  const [designSystemQuery, setDesignSystemQuery] = useState("");

  // Drag-drop state
  const [isDragging, setIsDragging] = useState(false);

  // Computed provider/model objects
  const activeProviderObj = AI_PROVIDERS.find(p => p.id === selectedProviderId) || AI_PROVIDERS[0];
  const activeModelObj = activeProviderObj?.models.find(m => m.id === selectedModelId) || activeProviderObj?.models[0];
  const targetProviderObj = AI_PROVIDERS.find(p => p.id === selectedProviderId) || activeProviderObj;

  // Persist provider/model to localStorage
  useEffect(() => {
    localStorage.setItem("designDraft-provider", selectedProviderId);
    localStorage.setItem("designDraft-model", selectedModelId);
    localStorage.setItem(`designDraft-apiKey-${selectedProviderId}`, apiKey);
    localStorage.setItem(`designDraft-baseUrl-${selectedProviderId}`, baseUrl);
  }, [selectedProviderId, selectedModelId, apiKey, baseUrl]);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setProviderMenuOpen(false);
        setPlusMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered design systems
  const filteredDsExamples = DESIGN_SYSTEMS.examples.filter(ds =>
    ds.name.toLowerCase().includes(designSystemQuery.toLowerCase())
  );
  const filteredDsLegacy = DESIGN_SYSTEMS.legacy.filter(ds =>
    ds.name.toLowerCase().includes(designSystemQuery.toLowerCase())
  );

  // Provider selection in menu
  const handleSelectProviderInMenu = (provId: string) => {
    setSelectedProviderId(provId);
    setModelMenuOpen(true);
    const pObj = AI_PROVIDERS.find(p => p.id === provId);
    if (pObj && pObj.models.length > 0) {
      setSelectedModelId(pObj.models[0].id);
      const savedKey = localStorage.getItem(`designDraft-apiKey-${provId}`) || "";
      setApiKeyDraft(savedKey);
      setApiKey(savedKey);
      setBaseUrl(pObj.defaultBaseUrl || "");
    }
  };

  // File handling
  const processFileList = (fileList: FileList) => {
    const newFiles = Array.from(fileList).map(file => {
      return new Promise<UploadedFile>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            name: file.name,
            type: file.type || "text/plain",
            url: URL.createObjectURL(file),
            data: (event.target?.result as string).split(",")[1] || "",
          });
        };
        reader.readAsDataURL(file);
      });
    });
    Promise.all(newFiles).then(results => {
      setFiles(prev => [...prev, ...results]);
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFileList(e.target.files);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFileList(e.dataTransfer.files);
    }
  };

  // Handle send
  const handleSend = (overrideInput?: string) => {
    const text = overrideInput || input;
    if (!text.trim() && files.length === 0) return;
    handleGenerate(text);
  };

  // Handle key down in contentEditable
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle input change from contentEditable
  const handleInput = () => {
    const text = contentEditableRef.current?.textContent || "";
    setInput(text);
  };

  // Generate handler
  const handleGenerate = async (overridePrompt?: string) => {
    const textToSubmit = overridePrompt || input;
    if (!textToSubmit.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);

    const fileContext = files.length > 0
      ? ` [Context: ${files.map(f => f.name).join(", ")}]`
      : "";
    const dsContext = selectedDesignSystem
      ? ` Use the "${selectedDesignSystem.name}" design system with proper spacing, typography, and color tokens.`
      : "";
    const fullPrompt = `${textToSubmit.trim()}${dsContext}${fileContext}`;

    try {
      const response = await fetch("/api/ai/generate-layer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: fullPrompt,
          provider: selectedProviderId,
          model: selectedModelId,
          apiKey,
          baseUrl: baseUrl || activeProviderObj.defaultBaseUrl,
        }),
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Failed to generate design");
      if (data.layers && Array.isArray(data.layers)) {
        onAddPreset(data.layers, undefined, true);
        // Auto-generate a title from the prompt
        if (onTitleGenerated && textToSubmit.trim()) {
          const autoTitle = textToSubmit.trim()
            .replace(/^(generate|create|design|make|build)\s+/i, "")
            .replace(/\b(app|mobile|screen|layout|page|interface|ui|ux|design)\b/gi, "")
            .replace(/\s+/g, " ")
            .trim()
            .split(" ")
            .slice(0, 4)
            .join(" ");
          const title = autoTitle.charAt(0).toUpperCase() + autoTitle.slice(1);
          onTitleGenerated(title || "AI Design");
        }
        setInput("");
        setFiles([]);
        if (contentEditableRef.current) contentEditableRef.current.textContent = "";
        setViewport({ x: 400, y: 120, zoom: 0.35 });
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate design layout.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-2xl px-4 pointer-events-auto select-none"
    >
      <div className="flex flex-col gap-2">
        {error && (
          <div className="text-[11px] text-red-300 bg-red-950/80 border border-red-800 px-3.5 py-2 rounded-2xl flex items-center justify-between shadow-xl">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-white font-bold ml-2 cursor-pointer text-sm">&times;</button>
          </div>
        )}

        {/* ═══ OUTER PILL INPUT BAR ═══ */}
        <div
          className={`bg-[#18181b]/95 border border-zinc-700 rounded-2xl shadow-2xl backdrop-blur-2xl transition-all duration-200 flex flex-col overflow-visible ${
            isDragging ? "border-2 border-indigo-500/50" : ""
          }`}
        >
          {/* Drag overlay */}
          {isDragging && (
            <div className="absolute inset-0 bg-indigo-500/10 backdrop-blur-sm z-[99] flex items-center justify-center pointer-events-none rounded-2xl">
              <div className="flex flex-col items-center gap-2 text-indigo-300">
                <Plus size={32} className="animate-bounce" />
                <span className="text-sm font-bold">Drop files to attach</span>
              </div>
            </div>
          )}

          <div className="flex flex-col p-2.5">
            {/* Uploaded files thumbnails */}
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 px-1 pb-2">
                {files.map((file, i) => (
                  <div key={`${file.name}-${i}`} className="group relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#121214]">
                    {file.type.startsWith("image/") ? (
                      <img src={file.url} alt={file.name} className="h-full w-full object-cover" />
                    ) : (
                      <FileText size={20} className="text-gray-400" />
                    )}
                    <button
                      onClick={() => removeFile(i)}
                      className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      title="Remove file"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Design System Badge */}
            {selectedDesignSystem && (
              <div className="flex items-center gap-1.5 px-2 pb-1.5">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-500/15 border border-purple-500/25 text-purple-300 text-xs">
                  <selectedDesignSystem.Logo className="w-3.5 h-3.5 rounded shrink-0" />
                  <span className="font-medium">{selectedDesignSystem.name}</span>
                  <button
                    onClick={() => setSelectedDesignSystem(null)}
                    className="ml-0.5 rounded-full hover:bg-purple-500/30 p-0.5 transition-colors"
                    title="Remove design system"
                  >
                    <X size={10} />
                  </button>
                </div>
              </div>
            )}

            {/* contentEditable input */}
            <div
              ref={contentEditableRef}
              contentEditable={!isGenerating}
              suppressContentEditableWarning
              data-placeholder="Describe your design..."
              className="w-full min-h-[20px] max-h-[180px] px-2 py-1.5 overflow-y-auto text-sm text-slate-100 bg-transparent empty:before:content-[attr(data-placeholder)] empty:before:text-zinc-500 leading-relaxed"
              style={{ outline: "none", border: "none", boxShadow: "none", whiteSpace: "pre-wrap", wordBreak: "break-word" }}
              onInput={handleInput}
              onKeyDown={handleKeyDown}
            />

            {/* ═══ BOTTOM CONTROL ROW ═══ */}
            <div className="flex items-center justify-between gap-2 pt-1 relative">
              <div className="flex items-center gap-1.5 flex-wrap relative">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  multiple
                  accept="image/*,.pdf,.txt,.json,.csv,.md,.doc,.docx,.xls,.xlsx"
                />

                {/* + Menu Button */}
                <button
                  onClick={() => { setPlusMenuOpen(!plusMenuOpen); setModelMenuOpen(false); setProviderMenuOpen(false); setShowDesignSystem(false); }}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all outline-none ${
                    plusMenuOpen ? "text-white bg-white/10" : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                  title="Upload files"
                >
                  <Plus size={16} />
                </button>

                {/* + Menu Dropdown */}
                {plusMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 min-w-[200px] bg-[#141416] border border-white/10 rounded-xl p-1.5 shadow-2xl z-[155]">
                    <button
                      onClick={() => { fileInputRef.current?.click(); setPlusMenuOpen(false); }}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors text-white/80 hover:bg-white/5 hover:text-white w-full text-left"
                    >
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span>Upload from computer</span>
                    </button>
                  </div>
                )}

                {/* Provider + Model selector pill */}
                <button
                  onClick={() => { setProviderMenuOpen(!providerMenuOpen); setModelMenuOpen(!modelMenuOpen); setPlusMenuOpen(false); setShowDesignSystem(false); }}
                  className="flex items-center gap-1.5 px-2 h-8 rounded-lg text-xs font-semibold transition-all hover:bg-white/10 text-gray-300 hover:text-white outline-none"
                  title="Choose AI Model & Provider"
                >
                  {activeProviderObj?.logo ? (
                    <img src={activeProviderObj.logo} alt="" className="w-4 h-4 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <Cpu size={14} className="text-indigo-400" />
                  )}
                  <span className="truncate max-w-[120px]">{activeModelObj?.name || activeProviderObj?.name || "Gemini 3.6 Flash"}</span>
                  <ChevronDown size={12} className="text-white/60 shrink-0" />
                </button>

                {/* Provider list dropdown */}
                {providerMenuOpen && !modelMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-[280px] max-h-[420px] rounded-xl shadow-2xl flex flex-col z-[200] overflow-hidden border border-white/10 bg-[#161619] text-white">
                    <div className="px-3 py-2 text-[10px] font-bold tracking-wider uppercase border-b border-white/10 text-white/40">AI Models</div>
                    <div className="overflow-y-auto p-1.5 space-y-0.5 custom-scrollbar" style={{ maxHeight: 340 }}>
                      {AI_PROVIDERS.map((p) => {
                        const isCurrent = p.id === selectedProviderId;
                        return (
                          <button
                            key={p.id}
                            onClick={() => handleSelectProviderInMenu(p.id)}
                            className={`flex items-center gap-3 w-full p-2 rounded-lg text-left transition-all ${
                              isCurrent ? "bg-white/10 text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <div className="w-6 h-6 rounded-md flex items-center justify-center overflow-hidden shrink-0 bg-white p-0.5">
                              <img src={p.logo} alt="" className="w-4 h-4 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-medium truncate">{p.name}</div>
                              <div className="text-[10px] text-gray-400">{p.models.length} models</div>
                            </div>
                            <ChevronRight size={14} className="text-gray-500 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Model selection dropdown */}
                {modelMenuOpen && providerMenuOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-[280px] max-h-[420px] rounded-xl shadow-2xl flex flex-col z-[200] overflow-hidden border border-white/10 bg-[#161619] text-white">
                    <div className="flex items-center gap-2 px-3 h-10 shrink-0 border-b border-white/10 bg-white/5">
                      <button onClick={() => setModelMenuOpen(false)} className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-white/10 text-gray-300 hover:text-white transition-colors">
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-xs font-semibold flex-1 truncate text-white">{targetProviderObj?.name}</span>
                    </div>
                    <div className="p-3 border-b border-white/10 bg-[#121215]">
                      <label className="text-[10px] font-bold uppercase tracking-wider mb-1.5 block text-gray-400">API Key</label>
                      <input
                        type="password"
                        value={apiKeyDraft}
                        onChange={(e) => { setApiKeyDraft(e.target.value); setApiKey(e.target.value); }}
                        onBlur={() => setApiKey(apiKeyDraft)}
                        placeholder="Paste API Key here..."
                        className="w-full h-8 px-2.5 rounded-lg text-xs outline-none bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-indigo-500/60 transition-colors"
                      />
                      {targetProviderObj?.defaultBaseUrl && (
                        <>
                          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 mt-2 block text-gray-400">Base URL</label>
                          <input
                            type="text"
                            value={baseUrl}
                            onChange={(e) => setBaseUrl(e.target.value)}
                            placeholder={targetProviderObj.defaultBaseUrl}
                            className="w-full h-8 px-2.5 rounded-lg text-xs outline-none bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-indigo-500/60 transition-colors"
                          />
                        </>
                      )}
                    </div>
                    <div className="p-1.5 overflow-y-auto custom-scrollbar" style={{ maxHeight: 240 }}>
                      <label className="text-[10px] font-bold uppercase tracking-wider mb-1 px-2 block text-gray-400">Models</label>
                      {targetProviderObj?.models.map((m) => {
                        const isSelected = m.id === selectedModelId;
                        return (
                          <button
                            key={m.id}
                            onClick={() => {
                              setSelectedModelId(m.id);
                              setProviderMenuOpen(false);
                              setModelMenuOpen(false);
                            }}
                            className={`flex items-center gap-2 w-full p-2 rounded-lg text-left transition-all ${
                              isSelected ? "bg-indigo-500/20 border border-indigo-500/30 text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-medium truncate">{m.name}</div>
                              {m.contextWindow ? <div className="text-[10px] text-gray-400 mt-0.5">{Math.round(m.contextWindow / 1000)}k context</div> : null}
                            </div>
                            {isSelected && <Check size={14} className="text-indigo-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 relative">
                {/* Design System icon */}
                <button
                  onClick={() => { setShowDesignSystem(!showDesignSystem); setPlusMenuOpen(false); setProviderMenuOpen(false); setModelMenuOpen(false); }}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all outline-none ${
                    showDesignSystem ? "text-purple-400 bg-purple-500/10" : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                  title="Design Systems"
                >
                  <LayoutGrid size={16} />
                </button>

                {/* Design Systems panel */}
                {showDesignSystem && (
                  <div className="absolute bottom-full right-0 mb-2 w-[260px] max-h-[420px] rounded-xl shadow-2xl flex flex-col z-[200] overflow-hidden border border-white/10 bg-[#161619] text-white">
                    <div className="px-3 py-2 text-[10px] font-bold tracking-wider uppercase border-b border-white/10 text-white/40">Design Systems</div>
                    <div className="px-2 py-1.5 shrink-0">
                      <div className="relative flex items-center bg-white/5 rounded-lg border border-white/10 px-2.5 py-1">
                        <LayoutGrid className="w-3.5 h-3.5 text-white/40 mr-1.5 shrink-0" />
                        <input
                          type="text"
                          placeholder="Search design systems..."
                          value={designSystemQuery}
                          onChange={(e) => setDesignSystemQuery(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="w-full bg-transparent text-xs text-white placeholder-white/30 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="overflow-y-auto flex-1 custom-scrollbar px-1.5 pb-1.5">
                      {filteredDsExamples.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">Examples</div>
                          {filteredDsExamples.map(ds => (
                            <button
                              key={ds.id}
                              onClick={() => {
                                setSelectedDesignSystem(ds);
                                setShowDesignSystem(false);
                              }}
                              className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg cursor-pointer transition-colors w-full text-left ${
                                selectedDesignSystem?.id === ds.id
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                  : "text-white/85 hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              <ds.Logo className="w-4 h-4 rounded shrink-0" />
                              <span className="font-medium">{ds.name}</span>
                              {selectedDesignSystem?.id === ds.id && <Check size={12} className="ml-auto text-purple-400" />}
                            </button>
                          ))}
                        </div>
                      )}
                      {filteredDsLegacy.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[10px] font-bold text-white/40 uppercase tracking-widest mt-2">Legacy</div>
                          {filteredDsLegacy.map(ds => (
                            <button
                              key={ds.id}
                              onClick={() => {
                                setSelectedDesignSystem(ds);
                                setShowDesignSystem(false);
                              }}
                              className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg cursor-pointer transition-colors w-full text-left ${
                                selectedDesignSystem?.id === ds.id
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                  : "text-white/85 hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              <ds.Logo className="w-4 h-4 rounded shrink-0" />
                              <span className="font-medium">{ds.name}</span>
                              {selectedDesignSystem?.id === ds.id && <Check size={12} className="ml-auto text-purple-400" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Send Button */}
                <button
                  onClick={() => isGenerating ? setIsGenerating(false) : handleSend()}
                  disabled={!isGenerating && !input.trim() && files.length === 0}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all shrink-0 ${
                    isGenerating
                      ? "bg-red-500 text-white"
                      : input.trim() || files.length > 0
                        ? "bg-white text-black hover:bg-gray-200 shadow-md"
                        : "bg-white/10 text-gray-500 cursor-not-allowed"
                  }`}
                  title={isGenerating ? "Stop generating" : "Send message"}
                >
                  {isGenerating ? (
                    <Square size={12} fill="currentColor" />
                  ) : (
                    <ArrowUp size={16} strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
