
import React, { useState, useEffect } from 'react';
import { Subject } from '../types';
import { GoogleGenAI } from "@google/genai";

interface PulseViewProps {
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
}

const PulseView: React.FC<PulseViewProps> = ({ subjects, setSubjects }) => {
  const [activeTab, setActiveTab] = useState('Current Vibe');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [journeyAnalysis, setJourneyAnalysis] = useState<string | null>(null);
  const [isAnalyzingJourney, setIsAnalyzingJourney] = useState(false);

  // Mock trend data for the graph
  const weeklyData = [65, 72, 68, 85, 92]; // Represents overall progress % over last 5 weeks
  const maxVal = 100;
  const graphPoints = weeklyData.map((val, i) => `${(i * 25)}% ${100 - val}%`).join(', ');

  useEffect(() => {
    if (activeTab === 'The Journey' && !journeyAnalysis) {
      generateJourneyAnalysis();
    }
  }, [activeTab]);

  const generateJourneyAnalysis = async () => {
    setIsAnalyzingJourney(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const context = subjects.map(s => `${s.name}: ${s.status} (${s.progress}%)`).join(', ');
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `My current academic profile is: ${context}. Based on these statuses (Steady, Rising, Needs Focus), describe the "Trajectory" of my academic journey. Is it an upward trend, a stabilizing phase, or a critical pivot point? Be inspiring and concise (under 50 words).`,
        config: {
          systemInstruction: "You are an AI data analyst specialized in student performance. You interpret data trends with empathy and strategic foresight.",
          temperature: 0.7,
        }
      });
      setJourneyAnalysis(response.text || "Your journey shows a strong upward trajectory with specific areas primed for breakthrough.");
    } catch (e) {
      console.error(e);
      setJourneyAnalysis("Your journey is currently stabilizing. Consistent efforts in focus areas will trigger the next growth phase.");
    } finally {
      setIsAnalyzingJourney(false);
    }
  };

  const generateAIAdvice = async (subject: Subject) => {
    setLoadingId(subject.id);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I am currently taking ${subject.name} (${subject.course}). My status is "${subject.status}" and my progress is ${subject.progress}%. Based on this, give me one specific piece of actionable academic advice to improve or maintain my performance. Be very concise.`,
        config: {
          systemInstruction: "You are an expert academic advisor. Provide high-impact, short, actionable tips.",
          temperature: 0.7,
        }
      });
      
      const advice = response.text || subject.insight;
      setSubjects(prev => prev.map(s => s.id === subject.id ? { ...s, insight: advice } : s));
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  };

  const renderJourneyTab = () => (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* AI Progress Graph Card */}
      <div className="bg-surface-dark rounded-[2rem] p-6 border border-white/5 shadow-xl relative overflow-hidden">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Weekly Velocity</p>
            <h4 className="text-xl font-bold">Academic Momentum</h4>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-white">+12%</p>
            <p className="text-[10px] text-green-400 font-bold uppercase tracking-widest">Growth</p>
          </div>
        </div>

        {/* SVG Graph Area */}
        <div className="relative h-40 w-full mb-4">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
            {/* Grid Lines */}
            <line x1="0" y1="25" x2="100" y2="25" stroke="white" strokeWidth="0.1" strokeOpacity="0.1" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="white" strokeWidth="0.1" strokeOpacity="0.1" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="white" strokeWidth="0.1" strokeOpacity="0.1" />
            
            {/* Area Fill */}
            <path
              d={`M 0 100 L 0 ${100 - weeklyData[0]} C 25 ${100 - weeklyData[1]}, 50 ${100 - weeklyData[2]}, 75 ${100 - weeklyData[3]}, 100 ${100 - weeklyData[4]} L 100 100 Z`}
              fill="url(#graphGradient)"
              fillOpacity="0.1"
            />
            
            {/* Main Line */}
            <path
              d={`M 0 ${100 - weeklyData[0]} C 25 ${100 - weeklyData[1]}, 50 ${100 - weeklyData[2]}, 75 ${100 - weeklyData[3]}, 100 ${100 - weeklyData[4]}`}
              fill="none"
              stroke="#f4d125"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Data Points */}
            {weeklyData.map((val, i) => (
              <circle key={i} cx={i * 25} cy={100 - val} r="2" fill="#f4d125" />
            ))}

            <defs>
              <linearGradient id="graphGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f4d125" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </svg>
          
          <div className="absolute bottom-[-20px] w-full flex justify-between px-1">
            {['W1', 'W2', 'W3', 'W4', 'Now'].map(l => (
              <span key={l} className="text-[9px] font-bold text-text-muted/40 uppercase tracking-widest">{l}</span>
            ))}
          </div>
        </div>
      </div>

      {/* AI Analysis Card */}
      <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="size-8 rounded-full bg-primary/20 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px] filled">auto_awesome</span>
          </div>
          <h5 className="font-bold text-base">AI Journey Insight</h5>
        </div>
        
        {isAnalyzingJourney ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-3 bg-white/5 rounded-full w-full"></div>
            <div className="h-3 bg-white/5 rounded-full w-4/5"></div>
          </div>
        ) : (
          <p className="text-sm text-text-muted leading-relaxed italic">
            "{journeyAnalysis}"
          </p>
        )}
      </div>

      {/* Predicted Milestones */}
      <div className="space-y-4">
        <h5 className="text-sm font-bold text-text-muted uppercase tracking-widest px-1">Predicted Milestones</h5>
        <div className="grid grid-cols-1 gap-3">
          {[
            { label: 'Capstone Readiness', date: 'In 3 weeks', icon: 'verified_user', color: 'text-primary' },
            { label: 'Math Fluency Peak', date: 'Expected Friday', icon: 'query_stats', color: 'text-blue-400' }
          ].map((m, i) => (
            <div key={i} className="bg-surface-dark border border-white/5 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`size-10 rounded-xl bg-white/5 flex items-center justify-center ${m.color}`}>
                  <span className="material-symbols-outlined">{m.icon}</span>
                </div>
                <div>
                  <p className="font-bold text-sm">{m.label}</p>
                  <p className="text-[10px] text-text-muted font-bold uppercase">{m.date}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-text-muted/30">chevron_right</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderVibeTab = () => (
    <div className="flex flex-col gap-6 animate-slide-up">
      {/* Vibe Visualizer */}
      <div className="relative w-full aspect-[4/3] rounded-[2rem] bg-surface-dark shadow-xl overflow-hidden flex flex-col items-center justify-center text-center p-6 border border-white/5">
        <div className="absolute inset-0 w-full h-full opacity-30 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180%] h-[180%] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent blur-[120px] rounded-full animate-pulse-soft"></div>
        </div>
        
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="size-32 rounded-full bg-gradient-to-br from-primary/80 to-primary/20 flex items-center justify-center shadow-[0_0_60px_rgba(244,209,37,0.4)] backdrop-blur-sm ring-1 ring-white/20">
            <span className="material-symbols-outlined text-white text-[64px] font-light">waves</span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-bold tracking-tight">Overall Vibe</p>
            <p className="text-text-muted text-base font-medium max-w-[220px]">You are maintaining a steady rhythm. Keep flowing.</p>
          </div>
        </div>
      </div>

      <h3 className="text-[22px] font-bold mt-4">Subject Breakdown</h3>

      <div className="flex flex-col gap-4">
        {subjects.map((subject) => (
          <details key={subject.id} className="group bg-surface-dark rounded-[1.5rem] border border-white/5 overflow-hidden transition-all duration-300">
            <summary className="p-5 flex items-center justify-between cursor-pointer list-none select-none">
              <div className="flex items-center gap-4">
                <div className="relative size-12 shrink-0">
                  <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                    <circle className="stroke-white/10" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                    <circle className={`stroke-current ${subject.color}`} cx="18" cy="18" fill="none" r="16" strokeWidth="3" strokeDasharray={`${subject.progress} 100`} strokeLinecap="round"></circle>
                  </svg>
                  <span className={`material-symbols-outlined absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20px] ${subject.color}`}>
                    {subject.icon}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-lg leading-none mb-1">{subject.name}</h4>
                  <p className="text-xs text-text-muted font-medium">Last update: {subject.lastUpdate}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`px-3 py-1 rounded-full bg-white/5 text-xs font-bold ${subject.color}`}>{subject.status}</div>
                <span className="material-symbols-outlined text-text-muted group-open:rotate-180 transition-transform">expand_more</span>
              </div>
            </summary>
            <div className="px-5 pb-5">
              <div className="h-px bg-white/5 mb-4"></div>
              <div className="p-4 rounded-xl bg-background-dark/50 border border-white/5 flex flex-col gap-3">
                <div className="flex gap-3">
                  <span className={`material-symbols-outlined ${subject.color} text-xl shrink-0`}>info</span>
                  <p className="text-sm text-text-muted font-medium leading-relaxed">{subject.insight}</p>
                </div>
                <button 
                  onClick={() => generateAIAdvice(subject)}
                  disabled={loadingId === subject.id}
                  className="w-full h-10 mt-2 bg-white/5 rounded-lg text-xs font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
                >
                  {loadingId === subject.id ? (
                    <span className="size-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                  )}
                  {loadingId === subject.id ? 'Thinking...' : 'Get AI Advice'}
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col items-center gap-2 pt-4">
        <h2 className="text-[32px] font-extrabold tracking-tight">Growth & Flow</h2>
        <p className="text-text-muted text-sm font-bold uppercase tracking-widest opacity-60">Your learning rhythm</p>
      </header>

      {/* Segmented Buttons */}
      <div className="flex p-1.5 bg-white/5 rounded-2xl">
        {['Current Vibe', 'The Journey'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === tab ? 'bg-[#181711] text-white shadow-sm' : 'text-text-muted'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Current Vibe' ? renderVibeTab() : renderJourneyTab()}

      <div className="h-12"></div>
    </div>
  );
};

export default PulseView;
