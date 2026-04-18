import { useState, useRef } from "react";
import { Music, Play, Pause, Loader2, Volume2, Save, Send, Mic } from "lucide-react";
import { generateAudio } from "../../lib/gemini";

export default function AudioGenerator() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("Kore");
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const voices = ["Puck", "Charon", "Kore", "Fenrir", "Zephyr"];

  const handleGenerate = async () => {
    if (!text) return;
    setLoading(true);
    try {
      const base64Audio = await generateAudio(text, voice);
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "audio/pcm" });
        // Since Gemini TTS returns raw PCM with 24000Hz, we should ideally wrap it in a WAV header or use AudioContext.
        // For simplicity, we'll assume it's playable if encoded correctly. 
        // Note: The gemini-api skill says decode and play with sample rate 24000.
        // To make it easy for standard <audio> tag, I'll display the base64 or inform how to use.
        // Actually, for a real app, I'd use an AudioContext buffer.
        // Let's create a simple WAV blob for the <audio> tag.
        
        const wavBlob = createWavBlob(bytes, 24000);
        const url = URL.createObjectURL(wavBlob);
        setAudioUrl(url);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to create a simple WAV header for 16-bit mono PCM
  const createWavBlob = (pcmData: Uint8Array, sampleRate: number) => {
    const buffer = new ArrayBuffer(44 + pcmData.length);
    const view = new DataView(buffer);
    
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 32 + pcmData.length, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, pcmData.length, true);
    
    const pcmView = new Uint8Array(buffer, 44);
    pcmView.set(pcmData);
    
    return new Blob([buffer], { type: 'audio/wav' });
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3 text-text-primary">
            <Music className="text-accent-indigo" /> AI Audio Studio
          </h2>
          <p className="text-text-secondary text-sm italic">High-fidelity text-to-speech with natural voices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-8 bg-bg-card border border-border-dim rounded-3xl shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest opacity-50">Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-2">Input Text</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter the text you want to convert into speech..."
                  className="w-full px-5 py-4 bg-bg-base border border-border-dim rounded-2xl focus:ring-2 focus:ring-accent-indigo focus:border-transparent outline-none transition-all resize-none h-48 text-sm text-text-primary placeholder:text-text-secondary/30"
                />
                <div className="mt-2 text-[10px] text-text-secondary/40 text-right">{text.length} characters</div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-3">Select Voice Persona</label>
                <div className="grid grid-cols-3 gap-3">
                  {voices.map((v) => (
                    <button
                      key={v}
                      onClick={() => setVoice(v)}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                        voice === v 
                        ? 'bg-accent-dim border-accent-indigo text-text-primary shadow-sm shadow-black/40' 
                        : 'bg-bg-base border-border-dim text-text-secondary hover:border-accent-indigo hover:text-text-primary'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !text}
              className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl hover:bg-accent-indigo/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg shadow-black/40"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Volume2 size={20} />}
              {loading ? "Synthesizing Audio..." : "Generate Audio"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
           <div className="h-full p-8 bg-bg-card border border-border-dim rounded-3xl shadow-sm flex flex-col items-center justify-center text-center">
             {!audioUrl ? (
               <div className="space-y-4">
                 <div className="p-6 bg-bg-base rounded-full inline-block text-text-secondary/20 border border-border-dim">
                    <Mic size={64} strokeWidth={1} />
                 </div>
                 <div>
                   <h3 className="text-lg font-bold text-text-primary">Studio Ready</h3>
                   <p className="text-sm text-text-secondary max-w-xs mx-auto mt-2">Generate an audio file to view controls and playback options.</p>
                 </div>
               </div>
             ) : (
               <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in duration-300">
                 <div className="relative group">
                    <div className="absolute inset-x-0 bottom-0 top-1/2 bg-accent-indigo/20 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 p-10 bg-bg-surface border border-border-dim rounded-full shadow-2xl flex items-center justify-center">
                       <button 
                        onClick={togglePlay}
                        className="p-8 bg-accent-indigo text-white rounded-full hover:scale-110 transition-transform shadow-lg shadow-black/60"
                       >
                         {isPlaying ? <Pause size={48} fill="currentColor" /> : <Play size={48} fill="currentColor" className="ml-2" />}
                       </button>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="space-y-1">
                       <h3 className="text-xl font-bold text-text-primary">{voice} Persona</h3>
                       <p className="text-xs text-text-secondary uppercase tracking-widest font-bold opacity-60">24kHz PCM | Professional Grade</p>
                    </div>

                    <div className="flex items-center gap-4">
                       <a 
                        href={audioUrl} 
                        download={`audio_${voice}_${Date.now()}.wav`}
                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-text-primary text-bg-base text-xs font-bold rounded-xl hover:bg-text-secondary transition-colors"
                       >
                         <Save size={14} /> Download File
                       </a>
                    </div>
                 </div>
                 
                 <audio 
                  ref={audioRef} 
                  src={audioUrl} 
                  onEnded={() => setIsPlaying(false)} 
                  className="hidden"
                 />
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
