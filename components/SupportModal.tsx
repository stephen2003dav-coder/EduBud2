
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from '../types';

interface SupportModalProps {
  onClose: () => void;
}

const SupportModal: React.FC<SupportModalProps> = ({ onClose }) => {
  const [chatMode, setChatMode] = useState<'menu' | 'chat'>('menu');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = { role: 'user', text: inputText };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
          { role: 'user', parts: [{ text: inputText }] }
        ],
        config: {
          systemInstruction: "You are a warm, professional, and empathetic student counselor named Pulse. You listen more than you speak. Provide encouraging, psychologically sound, yet brief advice. If a student seems in crisis, suggest professional university health services.",
          temperature: 0.7,
        }
      });

      const modelMessage: ChatMessage = { role: 'model', text: response.text || "I'm here for you. Tell me more about that." };
      setMessages(prev => [...prev, modelMessage]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I'm having a bit of trouble connecting. But I'm still here to listen." }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (chatMode === 'chat') {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col justify-end">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
        <div className="relative w-full h-[80vh] bg-[#1c1a12] rounded-t-[32px] flex flex-col shadow-2xl border-t border-white/5 animate-slide-up">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <button onClick={() => setChatMode('menu')} className="size-8 rounded-full bg-white/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            </button>
            <div className="text-center">
              <p className="font-bold">Pulse Counselor</p>
              <p className="text-[10px] text-primary uppercase font-bold">Always Online</p>
            </div>
            <button onClick={onClose} className="size-8 rounded-full bg-white/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <div className="size-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-[32px] filled">support_agent</span>
                </div>
                <p className="text-white font-bold text-lg">Talk to me</p>
                <p className="text-text-muted text-sm mt-1">I'm here to listen to anything on your mind.</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === 'user' ? 'bg-primary text-background-dark font-bold' : 'bg-surface-dark text-white border border-white/5'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-surface-dark p-4 rounded-2xl border border-white/5 flex gap-1">
                  <div className="size-1.5 bg-primary rounded-full animate-bounce"></div>
                  <div className="size-1.5 bg-primary rounded-full animate-bounce delay-75"></div>
                  <div className="size-1.5 bg-primary rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-background-dark/50 border-t border-white/5 pb-10">
            <div className="flex gap-2">
              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 bg-surface-dark border-none rounded-xl text-sm focus:ring-1 focus:ring-primary text-white py-3"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="size-12 rounded-xl bg-primary text-background-dark flex items-center justify-center disabled:opacity-50 transition-opacity"
              >
                <span className="material-symbols-outlined filled">send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>
      <div className="relative w-full bg-[#1c1a12] rounded-t-[32px] p-6 pb-12 shadow-2xl border-t border-white/5 animate-slide-up">
        <div className="w-12 h-1.5 bg-surface-dark rounded-full mx-auto mb-8"></div>
        
        <div className="mb-8 text-center sm:text-left">
          <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">How can we help?</h3>
          <p className="text-text-muted text-sm font-medium">Choose an option below to get started.</p>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => setChatMode('chat')}
            className="w-full group flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 hover:border-primary/50 transition-all"
          >
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-black transition-colors">
              <span className="material-symbols-outlined filled">support_agent</span>
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-white text-base">Talk to counselor</p>
              <p className="text-xs text-text-muted">Available now • Powered by Pulse AI</p>
            </div>
            <span className="material-symbols-outlined text-white/20 group-hover:text-primary">chevron_right</span>
          </button>

          <button className="w-full group flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 hover:border-primary/50 transition-all">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-black transition-colors">
              <span className="material-symbols-outlined filled">chat_bubble</span>
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-white text-base">Message a teacher</p>
              <p className="text-xs text-text-muted">Replies within 24 hours</p>
            </div>
            <span className="material-symbols-outlined text-white/20 group-hover:text-primary">chevron_right</span>
          </button>

          <button className="w-full group flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 hover:border-primary/50 transition-all">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-black transition-colors">
              <span className="material-symbols-outlined filled">edit_note</span>
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-white text-base">Write it out</p>
              <p className="text-xs text-text-muted">Private journal entry</p>
            </div>
            <span className="material-symbols-outlined text-white/20 group-hover:text-primary">chevron_right</span>
          </button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm font-medium text-text-muted/60 tracking-wide">
            You’re not bothering anyone.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SupportModal;
