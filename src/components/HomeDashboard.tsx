import React, { useState, useEffect } from "react";
import {
  Plus,
  Layout,
  Trash2,
  Clock,
  Palette,
  Sparkles,
  Wallet,
  Activity,
  Users,
  ShoppingBag,
  Plane,
  Utensils,
  Music,
  BarChart3,
  Bitcoin,
  BookOpen,
  Bot,
  Building2,
  Stethoscope,
  ArrowRight,
} from "lucide-react";
import { REMIX_TEMPLATES, RemixTemplate } from "../utils/remixTemplates";
import { VectorLayer } from "../types";

export interface Project {
  id: string;
  name: string;
  lastModified: number;
  layers: VectorLayer[];
}

interface HomeDashboardProps {
  onOpenProject: (projectId: string) => void;
  onCreateProject: () => void;
  onRemixTemplate: (template: RemixTemplate) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  wallet: <Wallet size={24} />,
  activity: <Activity size={24} />,
  users: <Users size={24} />,
  "shopping-bag": <ShoppingBag size={24} />,
  plane: <Plane size={24} />,
  utensils: <Utensils size={24} />,
  music: <Music size={24} />,
  "bar-chart": <BarChart3 size={24} />,
  bitcoin: <Bitcoin size={24} />,
  "book-open": <BookOpen size={24} />,
  bot: <Bot size={24} />,
  building: <Building2 size={24} />,
  stethoscope: <Stethoscope size={24} />,
  palette: <Palette size={24} />,
};

const CATEGORY_COLORS: Record<string, string> = {
  Finance: "from-teal-500/20 to-emerald-500/20 border-teal-500/30",
  Health: "from-violet-500/20 to-purple-500/20 border-violet-500/30",
  Social: "from-rose-500/20 to-pink-500/20 border-rose-500/30",
  Shopping: "from-orange-500/20 to-amber-500/20 border-orange-500/30",
  Travel: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  Food: "from-red-500/20 to-orange-500/20 border-red-500/30",
  Entertainment: "from-green-500/20 to-emerald-500/20 border-green-500/30",
  SaaS: "from-violet-500/20 to-indigo-500/20 border-violet-500/30",
  Crypto: "from-yellow-500/20 to-amber-500/20 border-yellow-500/30",
  Education: "from-blue-500/20 to-indigo-500/20 border-blue-500/30",
  AI: "from-fuchsia-500/20 to-purple-500/20 border-fuchsia-500/30",
  "Real Estate": "from-sky-500/20 to-cyan-500/20 border-sky-500/30",
  Healthcare: "from-emerald-500/20 to-green-500/20 border-emerald-500/30",
  "Design System": "from-violet-500/20 to-fuchsia-500/20 border-violet-500/30",
};

export default function HomeDashboard({
  onOpenProject,
  onCreateProject,
  onRemixTemplate,
}: HomeDashboardProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    const keys = Object.keys(localStorage);
    const loadedProjects: Project[] = [];

    for (const key of keys) {
      if (key.startsWith("project_")) {
        try {
          const item = localStorage.getItem(key);
          if (item) {
            const project = JSON.parse(item);
            if (project.layers && project.layers.length > 0) {
              loadedProjects.push(project);
            }
          }
        } catch (e) {
          // skip corrupted entries
        }
      }
    }

    loadedProjects.sort((a, b) => b.lastModified - a.lastModified);
    setProjects(loadedProjects);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Delete this design?")) {
      localStorage.removeItem("project_" + id);
      loadProjects();
    }
  };

  const categories = ["All", ...Array.from(new Set(REMIX_TEMPLATES.map((t) => t.category)))];
  const filteredTemplates =
    activeCategory === "All"
      ? REMIX_TEMPLATES
      : REMIX_TEMPLATES.filter((t) => t.category === activeCategory);

  return (
    <div className="min-h-screen bg-zinc-950 text-slate-200 p-8 flex flex-col font-sans overflow-y-auto">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Palette className="text-white" size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Lume</h1>
          </div>

          <button
            onClick={onCreateProject}
            className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-md shadow-purple-900/40 flex items-center gap-2 cursor-pointer"
          >
            <Plus size={18} />
            New Design
          </button>
        </header>

        {/* ===== REMIX TEMPLATES SECTION ===== */}
        <section className="mb-14">
          <div className="flex items-center gap-3 mb-5">
            <Sparkles size={20} className="text-purple-400" />
            <h2 className="text-lg font-semibold text-white">Remix Templates</h2>
            <span className="text-xs bg-purple-900/50 text-purple-300 px-2 py-0.5 rounded-full">
              {REMIX_TEMPLATES.length} templates
            </span>
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-purple-600 text-white"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => onRemixTemplate(template)}
                className={`group relative bg-gradient-to-br ${
                  CATEGORY_COLORS[template.category] || "from-zinc-800/50 to-zinc-900/50 border-zinc-700/30"
                } border rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-900/20 flex flex-col h-56`}
              >
                {/* Template Preview */}
                <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                  <div className="text-purple-300/60 group-hover:text-purple-300 transition-colors">
                    {ICON_MAP[template.icon] || <Layout size={32} />}
                  </div>

                  {/* Mini frame preview - show colored rectangles representing screens */}
                  <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-20 group-hover:opacity-40 transition-opacity p-4">
                    {[...Array(Math.min(5, Math.ceil(template.layers.filter((l) => l.type === "frame").length || 3)))].map(
                      (_, i) => (
                        <div
                          key={i}
                          className="rounded-md"
                          style={{
                            width: "18%",
                            height: "60%",
                            backgroundColor: template.accent,
                            opacity: 0.3 + i * 0.1,
                          }}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* Template Info */}
                <div className="p-3 bg-zinc-900/80 backdrop-blur-sm">
                  <h3 className="font-semibold text-zinc-200 text-sm truncate">{template.name}</h3>
                  <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{template.description}</p>
                  <div className="flex items-center gap-1 mt-2 text-[10px] text-zinc-600">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: template.accent }}
                    />
                    <span>{template.layers.filter((l) => l.type === "frame").length} screens</span>
                    <span className="mx-1">|</span>
                    <span>{template.layers.length} elements</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== MY DESIGNS SECTION ===== */}
        <section>
          <div className="flex items-center gap-3 mb-5">
            <Layout size={20} className="text-blue-400" />
            <h2 className="text-lg font-semibold text-white">My Recent Designs</h2>
            {projects.length > 0 && (
              <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded-full">
                {projects.length} designs
              </span>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 opacity-50">
              <Layout size={48} className="text-zinc-700 mb-3" />
              <p className="text-zinc-500 text-sm">No designs yet. Create one or remix a template above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onOpenProject(project.id)}
                  className="group relative bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-xl hover:shadow-blue-900/20 flex flex-col h-52"
                >
                  {/* Preview Thumbnail */}
                  <div className="flex-1 bg-zinc-950/50 flex items-center justify-center border-b border-zinc-800/50 relative overflow-hidden group-hover:bg-zinc-950 transition-colors">
                    {/* Show mini frame preview */}
                    <div className="flex gap-1 opacity-30 group-hover:opacity-50 transition-opacity">
                      {project.layers
                        .filter((l) => l.type === "frame")
                        .slice(0, 4)
                        .map((frame, i) => (
                          <div
                            key={i}
                            className="bg-zinc-700 rounded"
                            style={{ width: 24, height: 40 }}
                          />
                        ))}
                    </div>

                    <button
                      onClick={(e) => handleDelete(e, project.id)}
                      className="absolute top-3 right-3 p-2 bg-red-950/80 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-900 hover:text-red-200 z-10"
                      title="Delete design"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Details */}
                  <div className="p-3 bg-zinc-900">
                    <h3
                      className="font-semibold text-zinc-200 truncate text-sm"
                      title={project.name}
                    >
                      {project.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-zinc-500">
                      <Clock size={11} />
                      <span>{new Date(project.lastModified).toLocaleDateString()}</span>
                      <span className="text-zinc-700">|</span>
                      <span>{project.layers?.length || 0} layers</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
