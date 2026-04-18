/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  FileText, 
  Image as ImageIcon, 
  Music, 
  Calendar, 
  Globe, 
  UserCircle, 
  BookOpen, 
  Youtube,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  Clock,
  Zap
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Components
import BlogGenerator from "./components/tools/BlogGenerator";
import ImageGenerator from "./components/tools/ImageGenerator";
import AudioGenerator from "./components/tools/AudioGenerator";
import SocialScheduler from "./components/tools/SocialScheduler";
import WebsiteBuilder from "./components/tools/WebsiteBuilder";
import TextHumanizer from "./components/tools/TextHumanizer";
import CourseCreator from "./components/tools/CourseCreator";
import YoutubeSummarizer from "./components/tools/YoutubeSummarizer";

type ToolType = 
  | "dashboard" 
  | "blog" 
  | "image" 
  | "audio" 
  | "scheduler" 
  | "website" 
  | "humanizer" 
  | "book" 
  | "youtube";

interface ToolDef {
  id: ToolType;
  name: string;
  icon: any;
  description: string;
  color: string;
}

const TOOLS: ToolDef[] = [
  { id: "blog", name: "AI Blog Generator", icon: FileText, description: "Generate SEO-optimized blog posts in seconds.", color: "text-blue-500 bg-blue-50" },
  { id: "image", name: "Image Generator", icon: ImageIcon, description: "Create stunning visuals with Imagen 3.", color: "text-purple-500 bg-purple-50" },
  { id: "audio", name: "AI Audio", icon: Music, description: "Convert text to high-quality audio files.", color: "text-pink-500 bg-pink-50" },
  { id: "scheduler", name: "Social Media Scheduler", icon: Calendar, description: "Manage and schedule your social content.", color: "text-orange-500 bg-orange-50" },
  { id: "website", name: "AI Website Builder", icon: Globe, description: "Build landing pages with simple prompts.", color: "text-green-500 bg-green-50" },
  { id: "humanizer", name: "Text Humanizer", icon: UserCircle, description: "Refine AI text to sound more human.", color: "text-indigo-500 bg-indigo-50" },
  { id: "book", name: "Book & Course Creator", icon: BookOpen, description: "Structure and write entire courses/books.", color: "text-cyan-500 bg-cyan-50" },
  { id: "youtube", name: "Youtube Summarizer", icon: Youtube, description: "Get summaries of any YouTube video.", color: "text-red-500 bg-red-50" },
];

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolType>("dashboard");
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  // Close sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const renderTool = () => {
    switch (activeTool) {
      case "dashboard": return <DashboardView onSelect={setActiveTool} />;
      case "blog": return <BlogGenerator />;
      case "image": return <ImageGenerator />;
      case "audio": return <AudioGenerator />;
      case "scheduler": return <SocialScheduler />;
      case "website": return <WebsiteBuilder />;
      case "humanizer": return <TextHumanizer />;
      case "book": return <CourseCreator />;
      case "youtube": return <YoutubeSummarizer />;
      default: return <DashboardView onSelect={setActiveTool} />;
    }
  };

  return (
    <div className="flex h-screen bg-bg-base font-sans text-text-primary">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-bg-surface border-r border-border-dim transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 font-sans",
          !isSidebarOpen && "-translate-x-full lg:hidden"
        )}
      >
        <div className="flex h-16 items-center px-6 border-b border-border-dim">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-accent-indigo flex items-center justify-center text-white font-bold">O</div>
            <h1 className="text-xl font-bold tracking-tight text-accent-indigo">Nexus AI</h1>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <button
            onClick={() => setActiveTool("dashboard")}
            className={cn(
              "flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              activeTool === "dashboard" ? "bg-accent-dim text-text-primary shadow-sm shadow-black/20" : "text-text-secondary hover:bg-bg-card hover:text-text-primary"
            )}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <div className="mt-6 mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-text-secondary/40">Tools</div>
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTool === tool.id ? "bg-accent-dim text-text-primary shadow-sm shadow-black/20" : "text-text-secondary hover:bg-bg-card hover:text-text-primary"
              )}
            >
              <tool.icon size={18} className={activeTool === tool.id ? "text-accent-indigo" : "text-text-secondary"} />
              {tool.name}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border-dim italic text-[11px] text-text-secondary/40">
          Powered by Gemini AI • v2.4.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg-base overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-bg-base border-b border-border-dim sticky top-0 z-10">
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-2 text-text-secondary hover:bg-bg-card rounded-lg lg:hidden"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-accent-dim text-text-primary border border-accent-indigo/20 rounded-full text-xs font-semibold">
              <Zap size={14} className="text-accent-indigo" /> Ultra Fast Generation
            </div>
          </div>

          <div className="flex items-center gap-3">
             <div className="h-8 w-8 rounded-full bg-accent-indigo" title="Nexus Admin" />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto h-full"
            >
              {renderTool()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function DashboardView({ onSelect }: { onSelect: (id: ToolType) => void }) {
  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-2 text-text-primary">Creative Suite</h2>
        <p className="text-text-secondary">Supercharge your workflow with next-gen intelligence.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            className="group flex flex-col p-6 bg-bg-card border border-border-dim rounded-2xl hover:border-accent-indigo hover:shadow-xl hover:shadow-black transition-all text-left relative overflow-hidden"
          >
            <div className={cn("inline-flex items-center justify-center p-3 rounded-xl mb-4 transition-transform group-hover:scale-110 bg-bg-surface text-accent-indigo")}>
              <tool.icon size={24} />
            </div>
            <h3 className="text-lg font-bold mb-2 flex items-center justify-between text-text-primary">
              {tool.name}
              <ChevronRight size={16} className="text-text-secondary group-hover:text-accent-indigo transition-colors" />
            </h3>
            <p className="text-text-secondary text-sm leading-relaxed">{tool.description}</p>
            <span className="badge mt-4 self-start bg-accent-indigo/10 text-accent-indigo text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">Popular</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-8 bg-gradient-to-br from-accent-indigo to-accent-dim rounded-3xl text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 w-full md:w-2/3">
            <span className="inline-block px-3 py-1 bg-white/20 text-[10px] font-bold uppercase tracking-wider rounded-full mb-4">New Entry</span>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Launch with AI Websites</h2>
            <p className="text-indigo-100 mb-6 font-light">Turn any idea into a functional landing page with our next-gen builder. No coding required.</p>
            <button 
              onClick={() => onSelect("website")}
              className="px-6 py-3 bg-white text-bg-base font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-lg shadow-black/40"
            >
              Build Now
            </button>
          </div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-accent-indigo/20 rounded-full blur-3xl" />
        </div>

        <div className="p-8 bg-bg-card border border-border-dim rounded-3xl flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-text-secondary mb-6">
               <TrendingUp size={16} className="text-accent-indigo" /> <span className="text-[11px] font-bold uppercase tracking-widest opacity-60">System Log</span>
            </div>
            <h3 className="text-lg font-bold mb-4 text-text-primary">Recent Usage</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-accent-indigo animate-pulse" />
                <div>
                  <div className="text-xs font-semibold text-text-primary">Blog Module Active</div>
                  <div className="text-[10px] text-text-secondary italic">2 hours ago</div>
                </div>
              </div>
               <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-accent-indigo/40" />
                <div>
                  <div className="text-xs font-semibold text-text-primary">Imagen Sync Complete</div>
                  <div className="text-[10px] text-text-secondary italic">Yesterday</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-border-dim flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-text-secondary">
             <span>Tokens: 1.2M</span>
             <span className="text-accent-indigo">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

