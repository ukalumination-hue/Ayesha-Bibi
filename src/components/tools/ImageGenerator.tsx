import { useState } from "react";
import { ImageIcon, Send, Loader2, Download, ImagePlus, RefreshCcw } from "lucide-react";
import { generateImage } from "../../lib/gemini";

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: Date;
}

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const imageUrl = await generateImage(prompt);
      if (imageUrl) {
        setImages((prev) => [
          {
            id: crypto.randomUUID(),
            url: imageUrl,
            prompt,
            timestamp: new Date(),
          },
          ...prev,
        ]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (base64Url: string, name: string) => {
    const link = document.createElement("a");
    link.href = base64Url;
    link.download = `${name.replace(/\s+/g, "_")}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-accent-dim text-accent-indigo">
            <ImageIcon size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Image Generator</h2>
            <p className="text-text-secondary text-sm italic">Bring your imagination to life using Imagen AI.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest opacity-50">Settings</h3>
            <div>
              <label className="block text-xs font-semibold mb-2 text-text-secondary">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic city in the middle of a desert, neon lights, 4k, cinematic..."
                className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-xl focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all resize-none h-40 text-sm text-text-primary placeholder:text-text-secondary/30"
              />
            </div>
            
            <button
               onClick={handleGenerate}
               disabled={loading || !prompt}
               className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl hover:bg-accent-indigo/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg shadow-black/40"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
              {loading ? "Creating Magic..." : "Generate Image"}
            </button>
          </div>

          <div className="flex items-center gap-3 p-4 bg-accent-dim/20 border border-accent-indigo/20 rounded-2xl text-[11px] text-accent-indigo font-medium">
             <RefreshCcw size={14} className="animate-spin text-accent-indigo/50" /> Use specific descriptive words for better results.
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-primary">Generated Visuals</h3>
            <span className="px-3 py-1 bg-bg-card border border-border-dim text-text-secondary text-[10px] font-bold rounded-full uppercase tracking-widest">{images.length} Images</span>
          </div>

          {images.length === 0 ? (
            <div className="h-96 flex flex-col items-center justify-center text-text-secondary/20 space-y-4 bg-bg-card border border-dashed border-border-dim rounded-3xl">
              <ImageIcon size={64} strokeWidth={1} />
              <p className="text-sm font-medium">Start your first generation on the left.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
              {images.map((img) => (
                <div key={img.id} className="group relative bg-bg-card border border-border-dim rounded-3xl overflow-hidden shadow-sm hover:border-accent-indigo transition-all">
                  <div className="aspect-square bg-bg-base relative items-center justify-center flex">
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <button 
                        onClick={() => downloadImage(img.url, img.prompt)}
                        className="p-3 bg-white text-bg-base rounded-full hover:scale-110 transiton-transform"
                      >
                         <Download size={20} />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 bg-bg-card">
                    <p className="text-xs text-text-secondary line-clamp-2 italic">"{img.prompt}"</p>
                    <div className="mt-2 text-[10px] font-bold text-accent-indigo uppercase underline decoration-accent-indigo/30 underline-offset-4">Success</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
