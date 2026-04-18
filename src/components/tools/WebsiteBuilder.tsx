import { useState, useRef, useEffect } from "react";
import { Globe, Send, Loader2, Code2, Play, Download, Copy, Check, Eye } from "lucide-react";
import { generateText } from "../../lib/gemini";

export default function WebsiteBuilder() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [view, setView] = useState<'code' | 'preview'>('code');
  const [copied, setCopied] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setView('code');
    try {
      const gPrompt = `Build a complete, modern, and high-converting landing page for: "${prompt}".
      Output only a single self-contained HTML file including Tailwind CSS via CDN and essential scripts.
      Ensure the design is professional, mobile-responsive, and contains:
      - A hero section with a compelling headline and CTA
      - Features/Benefits section
      - Testimonials
      - A clean footer
      Use only Tailwind classes. Do not use external images unless from placeholder services.
      Return ONLY the raw HTML code without markdown backticks.`;

      const result = await generateText(gPrompt, {
        systemInstruction: "You are a world-class frontend developer specialized in high-converting landing pages."
      });
      if (result) {
        // Remove potential markdown code blocks
        const cleanedContent = result.replace(/```html|```/g, "").trim();
        setCode(cleanedContent);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'preview' && code && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(code);
        doc.close();
      }
    }
  }, [view, code]);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadHtml = () => {
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "index.html";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-accent-dim text-accent-indigo rounded-2xl">
             <Globe size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">AI Website Builder</h2>
            <p className="text-text-secondary text-sm italic">Generate high-converting landing pages from a simple prompt.</p>
          </div>
        </div>
        
        {code && (
          <div className="flex items-center gap-2">
             <div className="flex bg-bg-surface p-1 rounded-xl border border-border-dim">
               <button 
                onClick={() => setView('code')}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${view === 'code' ? 'bg-accent-dim shadow-sm text-text-primary' : 'text-text-secondary opacity-60'}`}
               >
                 <Code2 size={14} /> Code
               </button>
               <button 
                onClick={() => setView('preview')}
                className={`flex items-center gap-2 px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${view === 'preview' ? 'bg-accent-dim shadow-sm text-text-primary' : 'text-text-secondary opacity-60'}`}
               >
                 <Eye size={14} /> Preview
               </button>
             </div>
             <button onClick={copyCode} className="p-2 bg-bg-surface border border-border-dim rounded-xl text-text-secondary hover:text-accent-indigo transition-colors shadow-sm">
                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
             </button>
              <button onClick={downloadHtml} className="p-2 bg-accent-indigo text-white rounded-xl hover:bg-accent-indigo/90 transition-colors shadow-sm shadow-black/40">
                <Download size={18} />
             </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4 shadow-sm">
             <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-40">Builder Settings</h3>
             <div>
                <label className="block text-xs font-semibold mb-2 text-text-secondary">The Idea</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A premium dashboard for managing crypto assets with dark mode and real-time glassmorphism..."
                  className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-2xl text-sm text-text-primary focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all h-48 resize-none placeholder:text-text-secondary/20"
                />
             </div>
             
             <button
               onClick={handleGenerate}
               disabled={loading || !prompt}
               className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-accent-indigo/90 disabled:opacity-50 transition-all shadow-lg shadow-black/40"
             >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />}
                {loading ? "Designing Interface..." : "Generate Landing Page"}
             </button>
          </div>
          
          <div className="p-4 bg-accent-dim/20 rounded-2xl border border-accent-indigo/20 text-[11px] text-accent-indigo space-y-2">
             <p className="font-bold flex items-center gap-2 uppercase tracking-widest"><Globe size={12} /> Live Preview Ready</p>
             <p className="opacity-80">Once generated, you can refine your code or see a live hot-preview in the output window.</p>
          </div>
        </div>

        <div className="lg:col-span-3 bg-bg-card border border-border-dim rounded-3xl overflow-hidden flex flex-col shadow-sm">
           <div className="flex items-center justify-between px-6 py-4 border-b border-border-dim bg-bg-surface/50">
              <div className="flex items-center gap-2">
                 <div className="flex gap-1.5 pr-4 border-r border-border-dim">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                 </div>
                 <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest pl-2 opacity-50">omnibuilder_v1 / output.html</span>
              </div>
           </div>

           <div className="flex-1 overflow-auto relative bg-bg-base border-none">
              {!code ? (
                <div className="h-full flex flex-col items-center justify-center text-text-secondary/20">
                   <div className="p-8 bg-bg-surface rounded-full mb-4 border border-border-dim/50 shadow-inner">
                      <Code2 size={64} strokeWidth={1} />
                   </div>
                   <h3 className="text-lg font-bold text-text-primary opacity-80">Code Playground</h3>
                   <p className="text-sm text-text-secondary font-medium italic">Describe your landing page to see the magic happen.</p>
                </div>
              ) : view === 'code' ? (
                <pre className="p-8 text-xs font-mono text-accent-indigo/60 leading-relaxed overflow-auto h-full max-w-full">
                   <code>{code}</code>
                </pre>
              ) : (
                <iframe 
                  ref={iframeRef}
                  title="Preview"
                  className="w-full h-full bg-white border-none"
                  sandbox="allow-scripts allow-forms allow-popups"
                />
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
