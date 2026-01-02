
import React, { useState } from 'react';
import { Goal } from '../types';
import { GoogleGenAI } from "@google/genai";

interface ProfileViewProps {
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
}

const ProfileView: React.FC<ProfileViewProps> = ({ goals, setGoals }) => {
  const [newGoalText, setNewGoalText] = useState('');
  const [newGoalTimeframe, setNewGoalTimeframe] = useState<'short' | 'long'>('short');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const addGoal = () => {
    if (!newGoalText.trim()) return;
    const newGoal: Goal = {
      id: Math.random().toString(36).substr(2, 9),
      text: newGoalText,
      timeframe: newGoalTimeframe,
      completed: false,
      progress: 0,
    };
    setGoals([...goals, newGoal]);
    setNewGoalText('');
  };

  const updateGoalProgress = (id: string, delta: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const nextProgress = Math.min(100, Math.max(0, g.progress + delta));
        return { ...g, progress: nextProgress, completed: nextProgress === 100 };
      }
      return g;
    }));
  };

  const getAIAdvice = async () => {
    if (goals.length === 0) return;
    setIsGenerating(true);
    setAiAdvice(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const goalsSummary = goals.map(g => `- [${g.timeframe}] ${g.text} (${g.progress}% done)`).join('\n');
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I have the following academic goals:\n${goalsSummary}\n\nBased on these, give me personalized goal-setting advice or a strategy for the upcoming weeks. Be supportive and concise.`,
        config: {
          systemInstruction: "You are a top-tier academic strategist and coach. Provide high-impact, actionable, and encouraging advice for student goals.",
          temperature: 0.8,
        }
      });
      setAiAdvice(response.text || "Focus on consistency. Your long-term success is built on small daily habits.");
    } catch (e) {
      console.error(e);
      setAiAdvice("Could not connect to AI advisor. Keep pushing towards your goals!");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 p-4 sm:p-8">
      <header className="flex flex-col items-center gap-4 mt-4 sm:mt-8">
        <div className="size-24 sm:size-32 rounded-full border-4 border-primary/20 p-1">
          <div className="size-full rounded-full bg-cover bg-center shadow-2xl" style={{backgroundImage: "url('https://picsum.photos/seed/alex-profile/300')"}}></div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Alex Johnson</h2>
          <p className="text-text-muted font-bold tracking-widest text-[10px] sm:text-xs uppercase mt-1">Computer Science Major • Senior</p>
        </div>
      </header>

      {/* Academic Stats Grid - Responsive Column Count */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {[
          { label: 'GPA', value: '3.82', icon: 'school' },
          { label: 'Streak', value: '14 Days', icon: 'local_fire_department' },
          { label: 'Credits', value: '118', icon: 'inventory_2' },
          { label: 'Rank', value: '#12', icon: 'trophy' },
        ].map((stat, i) => (
          <div key={i} className="bg-surface-dark p-4 sm:p-5 rounded-2xl border border-white/5 flex flex-col gap-2">
            <span className="material-symbols-outlined text-primary text-lg sm:text-xl">{stat.icon}</span>
            <div>
              <p className="text-xl sm:text-2xl font-bold leading-none mb-1">{stat.value}</p>
              <p className="text-[9px] sm:text-[10px] font-bold text-text-muted uppercase tracking-widest">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Academic Goals Section */}
      <section className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-bold">Academic Goals</h3>
          <button 
            onClick={getAIAdvice}
            disabled={isGenerating || goals.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-[9px] sm:text-[10px] font-bold uppercase tracking-widest hover:bg-primary/20 transition-all disabled:opacity-50 shrink-0"
          >
            {isGenerating ? <div className="size-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></div> : <span className="material-symbols-outlined text-[12px] sm:text-[14px]">auto_awesome</span>}
            <span className="hidden xs:inline">AI Strategist</span>
            <span className="xs:hidden">Advice</span>
          </button>
        </div>

        {aiAdvice && (
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 relative group">
            <button onClick={() => setAiAdvice(null)} className="absolute top-2 right-2 size-6 flex items-center justify-center text-primary/40 hover:text-primary">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
            <p className="text-[10px] text-primary font-bold uppercase mb-1">Coach Insight</p>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed italic pr-4">"{aiAdvice}"</p>
          </div>
        )}

        {/* Goal Input - Responsive Layout */}
        <div className="bg-surface-dark p-4 rounded-2xl border border-white/5 space-y-4">
          <input 
            type="text" 
            value={newGoalText}
            onChange={(e) => setNewGoalText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addGoal()}
            placeholder="E.g., Master React hooks..."
            className="w-full bg-background-dark border-none rounded-xl text-sm text-white focus:ring-1 focus:ring-primary px-4 py-3 placeholder:text-text-muted/40"
          />
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <div className="flex flex-1 gap-2 min-w-[140px]">
              <button 
                onClick={() => setNewGoalTimeframe('short')}
                className={`flex-1 py-2.5 rounded-lg text-[9px] sm:text-[10px] font-bold uppercase transition-all border border-transparent ${newGoalTimeframe === 'short' ? 'bg-primary text-background-dark' : 'bg-white/5 text-text-muted border-white/5'}`}
              >
                Short
              </button>
              <button 
                onClick={() => setNewGoalTimeframe('long')}
                className={`flex-1 py-2.5 rounded-lg text-[9px] sm:text-[10px] font-bold uppercase transition-all border border-transparent ${newGoalTimeframe === 'long' ? 'bg-primary text-background-dark' : 'bg-white/5 text-text-muted border-white/5'}`}
              >
                Long
              </button>
            </div>
            <button 
              onClick={addGoal}
              className="px-6 py-2 bg-white/10 rounded-lg text-primary hover:bg-white/20 transition-all flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest sm:w-auto w-full"
            >
              <span className="material-symbols-outlined text-xl">add</span>
              <span className="sm:hidden">Add Goal</span>
            </button>
          </div>
        </div>

        {/* Goals List */}
        <div className="space-y-4">
          {goals.length === 0 && (
            <div className="text-center py-8 border-2 border-dashed border-white/5 rounded-3xl">
              <p className="text-text-muted text-xs font-bold uppercase tracking-widest opacity-40">No active goals</p>
              <p className="text-text-muted text-[10px] mt-1 italic">Add one above to track your progress</p>
            </div>
          )}
          {goals.map((goal) => (
            <div key={goal.id} className="bg-surface-dark p-4 sm:p-5 rounded-3xl border border-white/5 group shadow-lg hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`mt-1.5 size-2 sm:size-2.5 rounded-full shrink-0 ${goal.timeframe === 'short' ? 'bg-primary' : 'bg-blue-400'} shadow-[0_0_8px_rgba(244,209,37,0.4)]`}></div>
                  <p className={`font-bold text-sm sm:text-base transition-all break-words leading-tight ${goal.completed ? 'line-through opacity-40 text-text-muted' : 'text-white'}`}>
                    {goal.text}
                  </p>
                </div>
                <div className="shrink-0">
                  <span className={`text-[10px] sm:text-xs font-black px-2 py-0.5 rounded-md ${goal.completed ? 'bg-green-500/20 text-green-400' : 'bg-primary/20 text-primary'}`}>
                    {goal.progress}%
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                {/* Visual Progress Bar - Fully Responsive */}
                <div className="relative w-full h-2 sm:h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out relative ${
                      goal.completed 
                        ? 'bg-gradient-to-r from-green-600 to-green-400 shadow-[0_0_15px_rgba(74,222,128,0.5)]' 
                        : 'bg-gradient-to-r from-primary-dim to-primary shadow-[0_0_15px_rgba(244,209,37,0.4)]'
                    }`}
                    style={{width: `${goal.progress}%`}}
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.2)_50%,transparent_100%)] animate-[pulse_3s_infinite]"></div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => updateGoalProgress(goal.id, -10)}
                      className="size-8 sm:size-10 rounded-xl bg-white/5 text-text-muted hover:text-white hover:bg-white/10 flex items-center justify-center transition-all border border-white/5 active:scale-90"
                      aria-label="Decrease progress"
                    >
                      <span className="material-symbols-outlined text-lg">remove</span>
                    </button>
                    <button 
                      onClick={() => updateGoalProgress(goal.id, 10)}
                      className="size-8 sm:size-10 rounded-xl bg-white/5 text-text-muted hover:text-white hover:bg-white/10 flex items-center justify-center transition-all border border-white/5 active:scale-90"
                      aria-label="Increase progress"
                    >
                      <span className="material-symbols-outlined text-lg">add</span>
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => setGoals(prev => prev.filter(g => g.id !== goal.id))}
                    className="size-8 sm:size-10 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all border border-red-500/10 active:scale-90 sm:opacity-0 group-hover:opacity-100"
                    aria-label="Delete goal"
                  >
                    <span className="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* App Settings - Responsive Spacing */}
      <div className="space-y-3 sm:space-y-4">
        {[
          { label: 'Notification Settings', icon: 'notifications' },
          { label: 'Privacy & Security', icon: 'security' },
          { label: 'Help & Support', icon: 'help_center' },
          { label: 'Connected Accounts', icon: 'link' },
        ].map((item, i) => (
          <button key={i} className="w-full flex items-center justify-between p-4 sm:p-5 bg-surface-dark rounded-2xl border border-white/5 hover:bg-surface-highlight hover:border-white/10 transition-all text-left">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-text-muted text-xl">{item.icon}</span>
              <span className="font-bold text-sm sm:text-base text-white/90">{item.label}</span>
            </div>
            <span className="material-symbols-outlined text-text-muted text-lg">chevron_right</span>
          </button>
        ))}
      </div>

      <button className="w-full py-4 sm:py-5 rounded-2xl bg-red-500/10 text-red-400 font-extrabold tracking-widest uppercase text-[10px] sm:text-xs hover:bg-red-500/20 transition-all border border-red-500/5">
        Log Out
      </button>

      {/* Spacing for Nav */}
      <div className="h-16"></div>
    </div>
  );
};

export default ProfileView;
