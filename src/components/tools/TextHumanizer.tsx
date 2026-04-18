import { useState } from "react";
import { UserCircle, Send, Loader2, Copy, Check, Sparkles, RefreshCcw, LayoutDashboard } from "lucide-react";
import { generateText } from "../../lib/gemini";

export default function TextHumanizer() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleHumanize = async () => {
    if (!input) return;
    setLoading(true);
    try {
      const prompt = `Rewrite the following text to sound more "human", natural, and engaging.
      Rules:
      - Remove overly technical jargon or repetitive AI sentence structures.
      - Vary sentence length and structure.
      - Inject personality and a natural flow.
      - Maintain the original meaning perfectly.
      - Avoid common AI "tells" like overusing logical connectors or listathons.
      
      Text to rewrite: "${input}"`;

      const result = await generateText(prompt, {
        systemInstruction: "You are a master of creative writing and conversational linguistics."
      });
      setOutput(result || "");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-dim rounded-2xl text-accent-indigo">
               <UserCircle size={24} />
            </div>
            <div>
               <h2 className="text-2xl font-bold text-text-primary">Text Humanizer</h2>
               <p className="text-text-secondary text-sm italic">Infuse personality and warmth into any robotic AI text.</p>
            </div>
         </div>
         {output && (
           <button 
            onClick={copyToClipboard}
             className="flex items-center gap-2 px-6 py-2 bg-accent-indigo border border-accent-indigo/20 text-white text-xs font-bold rounded-xl hover:bg-accent-indigo/90 transition-all shadow-lg shadow-black/40"
           >
             {copied ? <Check size={14} className="text-white" /> : <Copy size={14} />}
             {copied ? "Saved to Clipboard" : "Copy Result"}
           </button>
         )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
         <div className="flex flex-col gap-6">
            <div className="bg-bg-card border border-border-dim rounded-3xl p-8 flex flex-col flex-1 shadow-sm">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest opacity-40">Original Input</h3>
                  <button onClick={() => setInput("")} className="text-[10px] font-bold text-text-secondary/40 hover:text-red-500 uppercase transition-colors">Clear All</button>
               </div>
               <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your AI-generated or stiff text here..."
                className="flex-1 w-full p-0 bg-transparent text-text-primary text-sm focus:ring-0 focus:border-none outline-none resize-none placeholder:text-text-secondary/20"
               />
               <div className="pt-6 mt-auto border-t border-border-dim/30 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-text-secondary opacity-40 uppercase tracking-widest">{input.length} characters</span>
                  <button 
                    onClick={handleHumanize}
                    disabled={loading || !input}
                    className="flex items-center gap-2 px-8 py-3 bg-accent-indigo text-white rounded-2xl font-bold text-sm hover:bg-accent-indigo/90 disabled:opacity-50 transition-all shadow-md shadow-black/20 group"
                  >
                     {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} className="group-hover:scale-125 transition-transform" />}
                     Humanize
                  </button>
               </div>
            </div>
            
            <div className="p-4 bg-accent-dim/20 border border-accent-indigo/20 rounded-2xl flex items-center gap-2 text-accent-indigo">
               <div className="bg-accent-indigo text-white p-1 rounded-full shadow-sm shadow-black/40"><RefreshCcw size={10} /></div>
               <p className="text-[11px] font-medium leading-relaxed opacity-80">Our proprietary algorithm uses advanced sentiment analysis to vary sentence flow and rhythm for maximum naturalness.</p>
            </div>
         </div>

         <div className="bg-bg-card border border-border-dim rounded-3xl p-8 flex flex-col shadow-sm overflow-hidden relative">
            <div className="flex items-center justify-between mb-4">
               <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest opacity-40">Humanized Version</h3>
               <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-indigo/20" />
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-indigo/20" />
               </div>
            </div>
            <div className="flex-1 w-full text-text-primary text-sm whitespace-pre-wrap leading-relaxed opacity-90 overflow-y-auto pr-2 custom-scrollbar">
               {output || (
                 <div className="h-full flex flex-col items-center justify-center text-text-secondary/10 gap-4">
                   <div className="bg-bg-surface p-6 rounded-full border border-border-dim shadow-inner"><LayoutDashboard size={48} strokeWidth={1} /></div>
                   <p className="text-sm font-medium italic opacity-60">Processed result will appear here.</p>
                 </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
