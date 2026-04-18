import { useState } from "react";
import { Youtube, Send, Loader2, Copy, Check, FileText, Share2, TrendingUp, Sparkles, MessageSquare } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { generateText } from "../../lib/gemini";

export default function YoutubeSummarizer() {
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!videoUrl && !transcript) return;
    setLoading(true);
    try {
      const prompt = `Provide a comprehensive and insightful summary of the following YouTube video.
      Video Context/Heading: "${videoUrl}"
      ${transcript ? `Full Transcript: "${transcript}"` : `Please provide a detailed summary based on the common knowledge or themes of the video given the title/URL: "${videoUrl}"`}
      The summary should include:
      - A key takeaway section
      - Detailed bullet points of main topics
      - Actionable insights or conclusions
      - A brief conclusion
      Format the summary in high-quality Markdown.`;

      const result = await generateText(prompt, {
        systemInstruction: "You are an expert content synthesist and information architect."
      });
      setSummary(result || "");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-dim rounded-2xl text-accent-indigo">
               <Youtube size={24} />
            </div>
            <div>
               <h2 className="text-2xl font-bold text-text-primary">YouTube Summarizer</h2>
               <p className="text-text-secondary text-sm italic">Distill hours of video into minutes of reading.</p>
            </div>
         </div>
         {summary && (
           <button 
            onClick={copyToClipboard}
             className="flex items-center gap-2 px-6 py-2 bg-accent-indigo border border-accent-indigo/20 text-white text-xs font-bold rounded-xl hover:bg-accent-indigo/90 transition-all shadow-lg shadow-black/40"
           >
             {copied ? <Check size={14} className="text-white" /> : <Copy size={14} />}
             {copied ? "Copied" : "Copy Summary"}
           </button>
         )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
         <div className="lg:col-span-1 space-y-6">
            <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4 shadow-sm">
               <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-40">Video Insights</h3>
               <div>
                  <label className="block text-xs font-semibold mb-2 text-text-secondary">Video URL or Title</label>
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="e.g. https://youtube.com/watch?v=..."
                    className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-2xl text-sm text-text-primary focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all placeholder:text-text-secondary/20"
                  />
               </div>
               
               <div>
                  <label className="block text-xs font-semibold mb-2 text-text-secondary">Paste Transcript (Optional)</label>
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="For higher accuracy, paste the transcript here..."
                    className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-2xl text-sm text-text-primary focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all h-48 resize-none placeholder:text-text-secondary/20"
                  />
               </div>
               
               <button
                 onClick={handleSummarize}
                 disabled={loading || (!videoUrl && !transcript)}
                 className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-accent-indigo/90 disabled:opacity-50 transition-all shadow-lg shadow-black/40"
               >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  {loading ? "Analyzing Video..." : "Summarize Content"}
               </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-bg-card border border-border-dim rounded-2xl flex flex-col gap-2 shadow-sm border-l-4 border-l-red-500">
                <TrendingUp size={16} className="text-red-500" />
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest opacity-40">Efficiency</span>
                <span className="text-lg font-bold text-text-primary">10x Faster</span>
              </div>
              <div className="p-4 bg-bg-card border border-border-dim rounded-2xl flex flex-col gap-2 shadow-sm border-l-4 border-l-accent-indigo">
                <MessageSquare size={16} className="text-accent-indigo" />
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest opacity-40">Insights</span>
                <span className="text-lg font-bold text-text-primary">Deep Scan</span>
              </div>
            </div>
         </div>

         <div className="lg:col-span-2 bg-bg-card border border-border-dim rounded-3xl overflow-hidden flex flex-col shadow-sm">
            <div className="flex items-center justify-between px-8 py-5 border-b border-border-dim bg-bg-surface/50">
               <div className="overflow-hidden">
                  <h3 className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-1 italic opacity-40">Artificial Synthesis</h3>
                  <div className="flex items-center gap-2 text-sm font-bold text-text-primary overflow-hidden truncate max-w-md">
                     <Youtube size={14} className="text-red-500 shrink-0" /> {videoUrl || "Video Summary Output"}
                  </div>
               </div>
               <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-indigo/20" />
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-indigo/20" />
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 prose prose-invert prose-red max-w-none custom-scrollbar">
               {summary ? (
                 <ReactMarkdown>{summary}</ReactMarkdown>
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-text-secondary/10 gap-6 py-20 pointer-events-none translate-y-[-20px]">
                    <div className="w-24 h-24 bg-bg-surface rounded-full flex items-center justify-center mb-4 border border-border-dim shadow-inner">
                       <FileText size={48} strokeWidth={1} />
                    </div>
                    <div className="text-center space-y-3">
                       <h3 className="text-lg font-bold text-text-primary border border-border-dim rounded-full px-8 py-2 uppercase tracking-tighter shadow-sm">System Idle</h3>
                       <p className="text-xs text-text-secondary uppercase tracking-[0.2em] font-bold opacity-40">Waiting for video data synthesis...</p>
                    </div>
                 </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
