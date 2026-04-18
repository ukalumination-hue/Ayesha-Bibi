import { useState } from "react";
import { Calendar, Loader2, Send, Clock, Plus, Trash2, Instagram, Twitter, Linkedin, Facebook, ChevronRight, Share2, Sparkles } from "lucide-react";
import { generateText } from "../../lib/gemini";

interface SocialPost {
  id: string;
  platform: string;
  content: string;
  scheduledTime: Date;
  status: 'scheduled' | 'draft';
}

export default function SocialScheduler() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState("twitter");
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'calendar' | 'drafts'>('calendar');

  const platforms = [
    { id: "twitter", icon: Twitter, color: "text-sky-400 bg-sky-400/10 border-sky-400/20" },
    { id: "instagram", icon: Instagram, color: "text-pink-400 bg-pink-400/10 border-pink-400/20" },
    { id: "linkedin", icon: Linkedin, color: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
    { id: "facebook", icon: Facebook, color: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20" },
  ];

  const generatePost = async () => {
    if (!idea) return;
    setLoading(true);
    try {
      const prompt = `Write a viral and engaging social media post for ${platform} based on this idea: "${idea}"
      Include relevant emojis and trending hashtags. Use a tone suitable for the specific platform.`;
      const result = await generateText(prompt, { 
        systemInstruction: `You are a social media strategist for ${platform}.` 
      });
      if (result) {
        const newPost: SocialPost = {
          id: crypto.randomUUID(),
          platform,
          content: result,
          scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Default to tomorrow
          status: 'draft',
        };
        setPosts([newPost, ...posts]);
        setIdea("");
      }
    } catch (error) {
       console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = (id: string) => {
     setPosts(posts.filter(p => p.id !== id));
  };

  const schedulePost = (id: string) => {
    setPosts(posts.map(p => p.id === id ? { ...p, status: 'scheduled' } : p));
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3 text-text-primary">
             <Calendar className="text-accent-indigo" /> Content Scheduler
          </h2>
          <p className="text-text-secondary text-sm italic">Plan, generate and organize your social media presence.</p>
        </div>
        <div className="flex gap-1 p-1 bg-bg-surface border border-border-dim rounded-xl">
           <button 
            onClick={() => setActiveTab('calendar')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'calendar' ? 'bg-accent-dim shadow-sm text-text-primary' : 'text-text-secondary opacity-60'}`}
           >
             Scheduled
           </button>
           <button 
            onClick={() => setActiveTab('drafts')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'drafts' ? 'bg-accent-dim shadow-sm text-text-primary' : 'text-text-secondary opacity-60'}`}
           >
             Drafts
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 bg-bg-card border border-border-dim rounded-3xl space-y-4">
             <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest opacity-40">New Content</h3>
             <div className="space-y-4">
                <div>
                   <label className="block text-[11px] font-bold mb-3 uppercase tracking-tighter text-text-secondary">Target Platforms</label>
                   <div className="flex gap-2">
                      {platforms.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setPlatform(p.id)}
                          className={`p-3 rounded-xl transition-all border ${platform === p.id ? 'border-accent-indigo bg-accent-dim shadow-sm' : 'border-border-dim bg-bg-base hover:border-accent-indigo/40'}`}
                        >
                          <p.icon size={20} className={platform === p.id ? 'text-accent-indigo' : 'text-text-secondary'} />
                        </button>
                      ))}
                   </div>
                </div>

                <div>
                   <label className="block text-[11px] font-bold mb-2 uppercase tracking-tighter text-text-secondary">Post Concept</label>
                   <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="Enter an idea for a post... e.g. Tips for remote work productivity"
                    className="w-full px-4 py-3 bg-bg-base border border-border-dim rounded-2xl text-sm text-text-primary focus:ring-2 focus:ring-accent-indigo focus:border-transparent transition-all outline-none h-32 resize-none placeholder:text-text-secondary/20"
                   />
                </div>

                <button
                  onClick={generatePost}
                  disabled={loading || !idea}
                  className="w-full py-4 bg-accent-indigo text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-accent-indigo/90 disabled:opacity-50 transition-all shadow-lg shadow-black/40"
                >
                   {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                   {loading ? "Thinking..." : "Generate Post Content"}
                </button>
             </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
           <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-primary">Planned Feed</h3>
              <div className="flex items-center gap-4 text-xs font-bold text-text-secondary opacity-60">
                 <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" /> Ready</span>
                 <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500" /> Draft</span>
              </div>
           </div>

           <div className="space-y-4">
              {posts.filter(p => activeTab === 'calendar' ? p.status === 'scheduled' : p.status === 'draft').length === 0 ? (
                <div className="h-64 bg-bg-card border-2 border-dashed border-border-dim rounded-3xl flex flex-col items-center justify-center text-text-secondary/20 gap-2">
                   <Clock size={48} strokeWidth={1} />
                   <p className="font-medium">No posts found for this view.</p>
                </div>
              ) : (
                posts
                  .filter(p => activeTab === 'calendar' ? p.status === 'scheduled' : p.status === 'draft')
                  .map((post) => {
                  const pConfig = platforms.find(p => p.id === post.platform)!;
                  return (
                    <div key={post.id} className="bg-bg-card border border-border-dim p-6 rounded-3xl flex flex-col md:flex-row gap-6 shadow-sm hover:border-accent-indigo transition-all group">
                       <div className={`p-4 rounded-2xl h-fit border ${pConfig.color}`}>
                          <pConfig.icon size={24} />
                       </div>
                       <div className="flex-1 space-y-4">
                          <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                <span className="text-xs font-bold uppercase tracking-widest text-text-secondary">{post.platform}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${post.status === 'scheduled' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                  {post.status}
                                </span>
                             </div>
                             <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-surface rounded-lg transition-all"><Share2 size={16} /></button>
                                <button onClick={() => deletePost(post.id)} className="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16} /></button>
                             </div>
                          </div>
                          <p className="text-sm font-medium text-text-primary leading-relaxed whitespace-pre-wrap opacity-80">{post.content}</p>
                          <div className="flex items-center justify-between pt-4 border-t border-border-dim">
                             <div className="flex items-center gap-2 text-xs text-text-secondary italic">
                                <Clock size={14} /> Scheduled: {post.scheduledTime.toLocaleDateString()} at 10:00 AM
                             </div>
                             {post.status === 'draft' && (
                               <button 
                                onClick={() => schedulePost(post.id)}
                                className="flex items-center gap-2 px-6 py-2 bg-accent-indigo text-white text-xs font-bold rounded-xl hover:bg-accent-indigo/90 transition-all opacity-0 group-hover:opacity-100 shadow-lg shadow-black/40"
                               >
                                 Schedule Post <ChevronRight size={14} />
                               </button>
                             )}
                          </div>
                       </div>
                    </div>
                  );
                })
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
