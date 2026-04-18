import { useState } from "react";
import { FileText, Send, Loader2, Copy, Check } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { generateText } from "../../lib/gemini";

export default function BlogGenerator() {
  const [topic, setTopic] = useState("");
  const [keywords, setKeywords] = useState("");
  const [loading, setLoading] = useState(false);
  const [blog, setBlog] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const prompt = `Write a comprehensive, engaging, and SEO-optimized blog post about "${topic}".
      Keywords to include: ${keywords}
      The blog should have:
      - A catchy title
      - An introduction
      - Multiple subheadings (H2, H3)
      - A conclusion
      - Bullet points for readability
      Format the output in high-quality Markdown.`;

      const result = await generateText(prompt, {
        systemInstruction: "You are a professional content writer and SEO expert."
      });
      setBlog(result || "");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(blog);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-text-primary">
            <FileText className="text-accent-indigo" /> AI Blog Generator
          </h2>
          <p className="text-text-secondary text-sm">Create high-quality blog posts in any niche.</p>
        </div>
        {blog && (
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-bg-surface border border-border-dim rounded-lg hover:bg-bg-card transition-colors text-text-primary"
          >
            {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
            {copied ? "Copied!" : "Copy Markdown"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        <div className="lg:col-span-1 space-y-4">
          <div className="p-6 bg-bg-card border border-border-dim rounded-2xl space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-text-secondary">Blog Topic</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. The Future of AI in Healthcare"
                className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-xl focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all resize-none h-32 text-sm text-text-primary placeholder:text-text-secondary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-text-secondary">Keywords (Optional)</label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g. machine learning, diagnosis, surgery"
                className="w-full px-4 py-2 bg-bg-base border border-border-dim rounded-xl focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all text-sm text-text-primary placeholder:text-text-secondary/30"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading || !topic}
              className="w-full py-3 bg-accent-indigo text-white font-bold rounded-xl hover:bg-accent-indigo/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg shadow-black/40"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              {loading ? "Generating..." : "Generate Blog Post"}
            </button>
          </div>

          <div className="p-4 bg-accent-dim/20 border border-accent-indigo/20 rounded-xl">
            <h4 className="text-xs font-bold text-accent-indigo uppercase tracking-wider mb-2">Quality Tip</h4>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Be specific with your topic. Instead of "Marketing", try "Effective Social Media Marketing for Small Businesses in 2024".
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-bg-card border border-border-dim rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-dim bg-bg-surface/50">
            <span className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-50">Output Window</span>
          </div>
          <div className="flex-1 p-8 overflow-y-auto prose prose-invert prose-indigo max-w-none">
            {blog ? (
              <ReactMarkdown>{blog}</ReactMarkdown>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-text-secondary/20 space-y-4">
                <FileText size={64} strokeWidth={1} />
                <p className="text-sm font-medium">Your generated blog post will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
