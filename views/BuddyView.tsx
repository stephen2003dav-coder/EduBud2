
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage, Subject, Goal } from '../types';

interface BuddyViewProps {
  subjects: Subject[];
  goals: Goal[];
}

const BuddyView: React.FC<BuddyViewProps> = ({ subjects, goals }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      const needsFocusSubject = subjects.find(s => s.status === 'Needs Focus');
      const risingSubject = subjects.find(s => s.status === 'Rising');
      const activeGoal = goals.find(g => !g.completed);
      
      let greeting = "Hey Alex! I'm your Study Buddy. ";
      
      if (needsFocusSubject) {
        greeting += `I noticed ${needsFocusSubject.name} could use a little extra focus today—want to dive into that? 📚`;
      } else if (risingSubject) {
        greeting += `You're absolutely crushing it in ${risingSubject.name}! Let's keep that momentum going. 📈`;
      } else if (activeGoal) {
        greeting += `Ready to make some more progress on your goal to "${activeGoal.text}"? I'm here to help! 🎯`;
      } else {
        greeting += "Ready to crush your goals today? I can help with study tips, performance advice, or planning your next session. 🚀";
      }

      setMessages([{
        role: 'model',
        text: greeting
      }]);
    }
  }, [subjects, goals, messages.length]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = { role: 'user', text: inputText };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const context = `
        User: Alex Johnson (Senior, CS Major)
        Subjects: ${subjects.map(s => `${s.name} (${s.status}, ${s.progress}% progress)`).join(', ')}
        Active Goals: ${goals.filter(g => !g.completed).map(g => g.text).join(', ')}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
          { role: 'user', parts: [{ text: inputText }] }
        ],
        config: {
          systemInstruction: `You are a friendly, upbeat, and expert AI Study Buddy for Alex. Your goal is to provide specific, actionable advice on studies, academic performance, and time management. 
          Use context: ${context}. 
          If Alex asks about performance, look at their subject status. If they ask for tips, suggest techniques like Active Recall, Spaced Repetition, or Pomodoro. 
          Keep your tone informal, encouraging, and focused on growth. Use occasional emojis.`,
          temperature: 0.8,
        }
      });

      const modelMessage: ChatMessage = { role: 'model', text: response.text || "I'm thinking... but you've got this! Tell me more about what's challenging you." };
      setMessages(prev => [...prev, modelMessage]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Oops, my brain lagged for a sec! 😅 Try that again?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      <header className="p-6 border-b border-white/5 flex items-center justify-between bg-surface-dark/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-primary flex items-center justify-center text-background-dark">
            <span className="material-symbols-outlined filled">smart_toy</span>
          </div>
          <div>
            <h2 className="font-bold text-lg leading-none">Study Buddy</h2>
            <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">Ready to Assist</p>
          </div>
        </div>
        <button className="size-8 rounded-full bg-white/5 flex items-center justify-center text-text-muted hover:text-white transition-colors">
          <span className="material-symbols-outlined text-sm">settings</span>
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
              m.role === 'user' 
                ? 'bg-primary text-background-dark font-bold rounded-tr-none' 
                : 'bg-surface-dark text-white border border-white/5 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-surface-dark p-4 rounded-2xl border border-white/5 flex gap-1 rounded-tl-none">
              <div className="size-1.5 bg-primary rounded-full animate-bounce"></div>
              <div className="size-1.5 bg-primary rounded-full animate-bounce delay-75"></div>
              <div className="size-1.5 bg-primary rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 pb-20">
        <div className="bg-surface-dark border border-white/10 rounded-2xl flex items-center p-2 shadow-2xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask for study advice..."
            className="flex-1 bg-transparent border-none text-sm text-white focus:ring-0 px-4 py-3 placeholder:text-text-muted/50"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isTyping}
            className="size-10 rounded-xl bg-primary text-background-dark flex items-center justify-center disabled:opacity-50 transition-all active:scale-90"
          >
            <span className="material-symbols-outlined filled">send</span>
          </button>
        </div>
        
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar py-1">
          {["Study tips", "Exam prep", "Schedule check", "Motivation"].map((hint) => (
            <button 
              key={hint}
              onClick={() => {
                setInputText(`Give me some ${hint.toLowerCase()} for my current load.`);
              }}
              className="whitespace-nowrap px-4 py-2 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-text-muted hover:bg-white/10 hover:text-white transition-all"
            >
              {hint}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BuddyView;
