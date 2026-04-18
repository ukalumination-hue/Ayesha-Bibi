import { useState } from "react";
import { BookOpen, Send, Loader2, Copy, Check, ChevronRight, ListChecks, FileText, ChevronDown, Plus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { generateText } from "../../lib/gemini";

interface Chapter {
  id: string;
  title: string;
  content: string;
  isGenerating: boolean;
}

export default function CourseCreator() {
  const [topic, setTopic] = useState("");
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  const generateOutline = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const prompt = `Create a detailed chapter-by-chapter outline for a comprehensive course about: "${topic}".
      Output only a numbered list of chapter titles (at least 6-8 chapters).
      No other text. Just the titles.`;

      const result = await generateText(prompt, {
        systemInstruction: "You are an instructional designer and academic expert."
      });

      if (result) {
        const titles = result.split(/\n/).filter(line => line.trim().match(/^\d+\.?/)).map(line => line.replace(/^\d+\.?\s*/, '').trim());
        const newChapters = titles.map((title) => ({
          id: crypto.randomUUID(),
          title,
          content: "",
          isGenerating: false,
        }));
        setChapters(newChapters);
        setActiveChapterId(newChapters[0]?.id || null);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const generateChapterContent = async (chapterId: string) => {
    const chapter = chapters.find(c => c.id === chapterId);
    if (!chapter || chapter.content) return;

    setChapters(prev => prev.map(c => c.id === chapterId ? { ...c, isGenerating: true } : c));

    try {
      const prompt = `Write the full content for the chapter titled "${chapter.title}" for a course on "${topic}".
      The content should be:
      - Educational and professional
      - Comprehensive (at least 1000 words)
      - Organized into subheaders (H2, H3)
      - Include practical exercises or summaries at the end
      Format in high-quality Markdown.`;

      const result = await generateText(prompt, {
        systemInstruction: "You are a subject matter expert and skilled educator."
      });

      setChapters(prev => prev.map(c => c.id === chapterId ? { ...c, content: result || "", isGenerating: false } : c));
    } catch (error) {
      console.error(error);
      setChapters(prev => prev.map(c => c.id === chapterId ? { ...c, isGenerating: false } : c));
    }
  };

  const activeChapter = chapters.find(c => c.id === activeChapterId);

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-accent-dim rounded-2xl text-accent-indigo">
            <BookOpen size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Book & Course Creator</h2>
            <p className="text-text-secondary text-sm italic">Structured, chapter-by-chapter AI content for authors and educators.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4 shadow-sm">
             <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-40">Course Engine</h3>
             <div>
                <label className="block text-xs font-semibold mb-2 text-text-secondary">Subject Title</label>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Master React in 2024: From Hooks to High Performance"
                  className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-2xl text-sm text-text-primary focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all h-32 resize-none placeholder:text-text-secondary/20"
                />
             </div>
             
             <button
               onClick={generateOutline}
               disabled={loading || !topic}
               className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-accent-indigo/90 disabled:opacity-50 transition-all shadow-lg shadow-black/40"
             >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <ListChecks size={20} />}
                {loading ? "Mapping Knowledge..." : "Generate Outline"}
             </button>
          </div>

          <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4 shadow-sm max-h-[400px] overflow-y-auto custom-scrollbar">
             <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-40">Curriculum</h3>
             {chapters.length === 0 ? (
               <p className="text-xs text-text-secondary italic opacity-40">Generate an outline first.</p>
             ) : (
               <div className="space-y-1">
                  {chapters.map((chapter, idx) => (
                    <button
                      key={chapter.id}
                      onClick={() => setActiveChapterId(chapter.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-all ${
                        activeChapterId === chapter.id 
                        ? 'bg-accent-dim text-accent-indigo border border-accent-indigo/20 shadow-sm' 
                        : 'text-text-secondary hover:bg-bg-surface border border-transparent hover:border-border-dim'
                      }`}
                    >
                       <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] ${activeChapterId === chapter.id ? 'bg-accent-indigo text-white shadow-lg' : 'bg-bg-base border border-border-dim'}`}>{idx + 1}</span>
                       <span className="truncate opacity-80 group-hover:opacity-100">{chapter.title}</span>
                       {chapter.content && <Check size={12} className="ml-auto text-green-500" />}
                    </button>
                  ))}
               </div>
             )}
          </div>
        </div>

        <div className="lg:col-span-3 bg-bg-card border border-border-dim rounded-3xl overflow-hidden flex flex-col shadow-sm min-h-[500px]">
           {activeChapter ? (
             <div className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="flex items-center justify-between px-8 py-5 border-b border-border-dim bg-bg-surface/30">
                   <div>
                      <h3 className="text-lg font-bold text-text-primary">{activeChapter.title}</h3>
                      <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest opacity-40">Chapter Content</p>
                   </div>
                   {!activeChapter.content && !activeChapter.isGenerating && (
                     <button
                      onClick={() => generateChapterContent(activeChapterId!)}
                      className="px-6 py-2 bg-accent-indigo text-white text-xs font-bold rounded-xl hover:bg-accent-indigo/90 transition-all shadow-md shadow-black/40"
                     >
                        Write Chapter
                     </button>
                   )}
                </div>

                <div className="flex-1 overflow-y-auto p-10 prose prose-invert prose-indigo max-w-none custom-scrollbar">
                   {activeChapter.isGenerating ? (
                     <div className="h-full flex flex-col items-center justify-center text-text-secondary/40 gap-4 opacity-70">
                        <div className="flex items-center gap-1">
                           <div className="w-1.5 h-1.5 bg-accent-indigo rounded-full animate-bounce delay-0" />
                           <div className="w-1.5 h-1.5 bg-accent-indigo rounded-full animate-bounce delay-150" />
                           <div className="w-1.5 h-1.5 bg-accent-indigo rounded-full animate-bounce delay-300" />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] animate-pulse">Authoring content...</p>
                     </div>
                   ) : activeChapter.content ? (
                     <ReactMarkdown>{activeChapter.content}</ReactMarkdown>
                   ) : (
                     <div className="h-full flex flex-col items-center justify-center text-text-secondary/20 gap-6 py-20 translate-y-[-20px]">
                        <div className="w-20 h-20 bg-bg-surface flex items-center justify-center rounded-full border border-border-dim shadow-inner">
                           <FileText size={48} strokeWidth={1} />
                        </div>
                        <div className="text-center space-y-2 max-w-xs">
                           <p className="font-bold text-text-primary text-sm italic opacity-60">"The empty page is the greatest teacher."</p>
                           <p className="text-xs text-text-secondary leading-relaxed uppercase tracking-tighter opacity-40">Chapter "${activeChapter.title}" has no content yet. Click "Write Chapter" to begin authoring.</p>
                        </div>
                     </div>
                   )}
                </div>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center text-text-secondary/10 gap-4 opacity-80">
                <BookOpen size={64} strokeWidth={1} />
                <p className="text-sm font-medium italic opacity-40">Create course outline to start writing.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
