
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

interface JournalViewProps {
  onDone: () => void;
}

const JournalView: React.FC<JournalViewProps> = ({ onDone }) => {
  const [entry, setEntry] = useState('');
  const [sliderVal, setSliderVal] = useState(65);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  const getMoodLabel = (val: number) => {
    if (val < 25) return 'Drained';
    if (val < 50) return 'Tired';
    if (val < 75) return 'Content';
    return 'Wired';
  };

  const handleDone = async () => {
    if (entry.length < 10) {
      onDone();
      return;
    }

    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I just wrote this in my journal: "${entry}". I am feeling ${getMoodLabel(sliderVal)} (score ${sliderVal}/100). Please give me a very short (max 2 sentences) empathetic insight or encouraging advice for my day.`,
        config: {
          systemInstruction: "You are an empathetic student counselor. Your responses are warm, supportive, and very brief.",
          temperature: 0.7,
        }
      });
      setInsight(response.text || "That's a powerful reflection. Keep moving forward.");
    } catch (e) {
      console.error(e);
      onDone();
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (insight) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-background-dark">
        <div className="size-20 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6 animate-pulse-soft">
          <span className="material-symbols-outlined text-[40px] filled">auto_awesome</span>
        </div>
        <h2 className="text-2xl font-bold mb-4">Daily Insight</h2>
        <p className="text-lg text-text-muted leading-relaxed mb-8 italic">"{insight}"</p>
        <button 
          onClick={onDone}
          className="w-full h-14 bg-primary text-background-dark rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
        >
          Got it, thanks
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full min-h-screen px-6 py-12">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onDone} className="size-10 flex items-center justify-center rounded-full bg-surface-dark text-text-muted">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-0.5">Today</p>
          <p className="text-sm font-bold">Oct 24</p>
        </div>
        <button 
          onClick={handleDone} 
          disabled={isAnalyzing}
          className="h-10 px-5 rounded-full bg-primary/10 text-primary font-bold text-sm hover:bg-primary/20 transition-all flex items-center gap-2"
        >
          {isAnalyzing ? <span className="size-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></span> : 'Done'}
        </button>
      </header>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Good evening, Alex</h1>
        <p className="text-text-muted text-lg font-medium leading-relaxed opacity-80">Ready to untangle your thoughts?</p>
      </div>

      <div className="flex-1 relative group">
        <div className="absolute inset-0 pointer-events-none opacity-[0.05]" style={{backgroundImage: "linear-gradient(#9ca3af 1px, transparent 1px)", backgroundSize: "100% 2rem"}}></div>
        <textarea
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder="What's been on your mind lately?"
          className="w-full h-full bg-transparent border-none p-0 text-xl leading-8 text-white placeholder:text-text-muted/30 focus:ring-0 resize-none no-scrollbar"
        />
        <div className="absolute top-0 -right-2 size-2 rounded-full bg-primary animate-pulse opacity-50"></div>
      </div>

      <div className="mt-auto pt-8 pb-12">
        <div className="bg-surface-dark rounded-[2rem] p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-bold">How are you feeling?</span>
            <span className="px-3 py-1 rounded-lg bg-primary/20 text-primary text-xs font-bold">{getMoodLabel(sliderVal)}</span>
          </div>
          
          <div className="relative h-12 flex items-center group">
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary/50 to-primary transition-all duration-300"
                style={{width: `${sliderVal}%`}}
              ></div>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={sliderVal}
              onChange={(e) => setSliderVal(parseInt(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div 
              className="absolute pointer-events-none size-8 rounded-full bg-background-dark border-2 border-primary shadow-xl flex items-center justify-center -ml-4 transition-all duration-300"
              style={{left: `${sliderVal}%`}}
            >
              <span className="material-symbols-outlined filled text-primary text-sm">sentiment_satisfied</span>
            </div>
            
            <div className="absolute top-8 w-full flex justify-between px-1">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest opacity-40">Low</span>
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest opacity-40">High</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-8 opacity-40">
          <span className="material-symbols-outlined text-[14px]">lock</span>
          <p className="text-[10px] font-bold uppercase tracking-widest">Private & Secure</p>
        </div>
      </div>
    </div>
  );
};

export default JournalView;
