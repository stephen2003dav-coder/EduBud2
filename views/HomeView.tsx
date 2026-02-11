
import React, { useState, useEffect, useRef } from 'react';
import { Task } from '../types';
import { GoogleGenAI, Modality } from "@google/genai";

interface HomeViewProps {
  onOpenSupport: () => void;
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onGoToBuddy: () => void;
  onGoToJournal: () => void;
}

type BreathingState = 'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'finished';
type EmergencyType = 'medical' | 'mental' | null;

const HomeView: React.FC<HomeViewProps> = ({ onOpenSupport, tasks, onToggleTask, onGoToBuddy, onGoToJournal }) => {
  const [energy, setEnergy] = useState(30);
  const [breathingStep, setBreathingStep] = useState<BreathingState>('idle');
  const [cycles, setCycles] = useState(0);
  const maxCycles = 4;
  
  // Emergency State
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [emergencyType, setEmergencyType] = useState<EmergencyType>(null);
  const [emergencyDesc, setEmergencyDesc] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [emergencySent, setEmergencySent] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);

  const getEnergyLabel = (val: number) => {
    if (val < 33) return 'Drained';
    if (val < 66) return 'Okay';
    return 'Wired';
  };

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const playVoiceCue = async (text: string) => {
    // Fallback to Web Speech API for reliability
    const speakFallback = () => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8; // Calmly and slowly
        window.speechSynthesis.speak(utterance);
      }
    };

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ parts: [{ text: `Say calmly and slowly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio && audioContextRef.current) {
        const audioData = decodeBase64(base64Audio);
        const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
      } else {
        speakFallback();
      }
    } catch (error) {
      console.error("AI TTS failed, falling back to Web Speech API", error);
      speakFallback();
    }
  };

  const startBreathingExercise = () => {
    setCycles(0);
    setBreathingStep('inhale');
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
  };

  useEffect(() => {
    if (breathingStep === 'idle' || breathingStep === 'finished') return;
    let timer: number;
    const duration = 4000;
    if (cycles >= maxCycles) {
      setBreathingStep('finished');
      playVoiceCue("You've completed your session. Well done.");
      return;
    }
    const cues = {
      inhale: "Inhale slowly",
      hold1: "Hold your breath",
      exhale: "Exhale gently",
      hold2: "Wait"
    };
    if (breathingStep in cues) {
      playVoiceCue(cues[breathingStep as keyof typeof cues]);
    }
    timer = window.setTimeout(() => {
      setBreathingStep((prev) => {
        switch (prev) {
          case 'inhale': return 'hold1';
          case 'hold1': return 'exhale';
          case 'exhale': return 'hold2';
          case 'hold2': 
            setCycles(c => c + 1);
            return 'inhale';
          default: return 'idle';
        }
      });
    }, duration);
    return () => clearTimeout(timer);
  }, [breathingStep, cycles]);

  const handleSendEmergency = () => {
    // Simulate alerting faculty
    setEmergencySent(true);
    setTimeout(() => {
      setIsEmergencyOpen(false);
      setEmergencySent(false);
      setEmergencyType(null);
      setEmergencyDesc('');
    }, 3000);
  };

  const openLofiPlaylist = () => {
    window.open('https://open.spotify.com/playlist/37i9dQZF1DX8Ueb9CxcvQH', '_blank');
  };

  const schedule = [
    { time: '09:00', label: 'Calculus II', type: 'class', icon: 'calculate' },
    { time: '11:30', label: 'Mid-term Break', type: 'break', icon: 'event_available', special: true },
    { time: '14:00', label: 'World History', type: 'class', icon: 'history_edu' },
  ];

  return (
    <div className="flex flex-col gap-8 p-6 pb-36 animate-fade-in relative min-h-screen bg-[#181711]">
      
      {/* SOS EMERGENCY FLOATING BUTTON */}
      <div className="fixed bottom-48 right-6 z-50 pointer-events-none flex flex-col items-end gap-2">
         <div className="bg-red-500 text-white px-3 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg animate-pulse">Emergency SOS</div>
         <button 
          onClick={() => setIsEmergencyOpen(true)}
          className="size-16 rounded-full bg-red-600 text-white shadow-[0_8px_30px_rgba(220,38,38,0.5)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 border-4 border-[#181711] pointer-events-auto group animate-bounce-slow"
        >
          <span className="material-symbols-outlined text-[34px] filled group-hover:animate-ping">sos</span>
        </button>
      </div>

      {/* Floating Counselor Button */}
      <div className="fixed bottom-28 right-6 z-50 flex flex-col items-end gap-2 group pointer-events-none">
        <div className="bg-surface-dark/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 text-[10px] font-bold uppercase tracking-widest text-primary shadow-xl">
          Feeling Overwhelmed?
        </div>
        <button 
          onClick={onOpenSupport}
          className="size-14 rounded-full bg-primary text-background-dark shadow-[0_8px_30px_rgba(244,209,37,0.5)] flex items-center justify-center transition-all hover:scale-110 active:scale-95 border-4 border-[#181711] pointer-events-auto"
        >
          <span className="material-symbols-outlined text-[30px] filled">support_agent</span>
        </button>
      </div>

      {/* Emergency Modal */}
      {isEmergencyOpen && (
        <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-2xl flex items-end sm:items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-md bg-surface-dark border border-white/10 rounded-[2.5rem] p-8 shadow-2xl space-y-8 animate-slide-up">
            {!emergencySent ? (
              <>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-3xl font-black text-red-500 tracking-tighter uppercase italic">Emergency Alert</h3>
                    <p className="text-text-muted text-sm font-bold uppercase tracking-widest mt-1">Alerting Nearby Faculty</p>
                  </div>
                  <button onClick={() => setIsEmergencyOpen(false)} className="size-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-black uppercase tracking-widest text-white/40 mb-2">Select Emergency Type</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setEmergencyType('medical')}
                      className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${emergencyType === 'medical' ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'}`}
                    >
                      <span className="material-symbols-outlined text-4xl filled">medical_services</span>
                      <span className="text-xs font-bold uppercase">Medical</span>
                    </button>
                    <button 
                      onClick={() => setEmergencyType('mental')}
                      className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${emergencyType === 'mental' ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'}`}
                    >
                      <span className="material-symbols-outlined text-4xl filled">psychology</span>
                      <span className="text-xs font-bold uppercase">Mental Health</span>
                    </button>
                  </div>
                </div>

                {emergencyType && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-3">
                      <p className="text-xs font-black uppercase tracking-widest text-white/40">Describe the situation (Max 50 words)</p>
                      <div className="relative">
                        <textarea 
                          value={emergencyDesc}
                          onChange={(e) => setEmergencyDesc(e.target.value.split(/\s+/).slice(0, 50).join(" "))}
                          placeholder="What's happening? Be brief..."
                          className="w-full bg-white/5 border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 text-sm h-28 focus:ring-red-500 focus:border-red-500 resize-none"
                        />
                        <div className="absolute bottom-3 right-4 text-[10px] font-black text-white/20 uppercase tracking-widest">
                          {emergencyDesc.split(/\s+/).filter(x => x).length}/50 words
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button 
                        onMouseDown={() => setIsRecording(true)}
                        onMouseUp={() => setIsRecording(false)}
                        className={`flex-1 flex items-center justify-center gap-3 h-14 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${isRecording ? 'bg-red-600 scale-95 shadow-inner' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                      >
                        <span className="material-symbols-outlined filled">{isRecording ? 'graphic_eq' : 'mic'}</span>
                        {isRecording ? 'Recording...' : 'Hold for Voice Note'}
                      </button>
                    </div>

                    <button 
                      onClick={handleSendEmergency}
                      className="w-full h-16 bg-red-600 rounded-2xl flex items-center justify-center gap-3 text-white font-black text-sm uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(220,38,38,0.3)] hover:bg-red-700 active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined filled">send</span>
                      Alert Nearby Faculty
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 animate-fade-in">
                <div className="size-24 rounded-full bg-red-500 flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.5)] animate-bounce">
                  <span className="material-symbols-outlined text-white text-5xl filled">sensors</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter italic">Alerts Sent</h3>
                  <p className="text-text-muted font-bold text-sm uppercase tracking-widest">Nearby faculty and security notified. Stay put.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Breathing Overlay */}
      {breathingStep !== 'idle' && (
        <div className="fixed inset-0 z-[100] bg-background-dark/98 backdrop-blur-3xl flex flex-col items-center justify-between p-12 animate-fade-in">
          <button 
            onClick={() => setBreathingStep('idle')}
            className="self-end size-12 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>

          <div className="flex flex-col items-center gap-12 flex-1 justify-center w-full">
            {breathingStep !== 'finished' ? (
              <>
                <div className="relative size-64 flex items-center justify-center">
                  <div className={`absolute inset-0 bg-primary/20 rounded-full blur-3xl transition-all duration-[4000ms] ease-in-out ${breathingStep === 'inhale' ? 'scale-150 opacity-40' : 'scale-100 opacity-20'}`}></div>
                  <div className={`absolute inset-0 rounded-full border-2 border-primary/20 transition-all duration-[4000ms] ease-in-out ${breathingStep === 'inhale' ? 'scale-125' : 'scale-100'}`}></div>
                  <div 
                    className={`rounded-full bg-primary shadow-[0_0_60px_rgba(244,209,37,0.6)] flex items-center justify-center transition-all duration-[4000ms] ease-in-out ${
                      breathingStep === 'inhale' ? 'size-56' : 
                      breathingStep === 'exhale' ? 'size-24' : 
                      'size-56 transition-none'
                    }`}
                  >
                    <span className="material-symbols-outlined text-background-dark text-4xl filled">
                      {breathingStep === 'inhale' ? 'expand' : 
                       breathingStep === 'exhale' ? 'compress' : 'pause'}
                    </span>
                  </div>
                </div>

                <div className="text-center space-y-4">
                  <h3 className="text-4xl font-black text-white uppercase tracking-tighter animate-pulse">
                    {breathingStep === 'inhale' && 'Inhale'}
                    {breathingStep === 'hold1' && 'Hold'}
                    {breathingStep === 'exhale' && 'Exhale'}
                    {breathingStep === 'hold2' && 'Wait'}
                  </h3>
                  <div className="flex gap-2 justify-center">
                    {[...Array(maxCycles)].map((_, i) => (
                      <div key={i} className={`size-2 rounded-full transition-all ${i < cycles ? 'bg-primary scale-125' : 'bg-white/10'}`}></div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center space-y-8 animate-slide-up">
                <div className="size-24 rounded-full bg-primary/20 text-primary flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(244,209,37,0.2)]">
                  <span className="material-symbols-outlined text-4xl filled">check_circle</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-white">Mind Cleared</h3>
                  <p className="text-text-muted font-bold text-sm uppercase tracking-widest">You're back in control, Alex.</p>
                </div>
                <button 
                  onClick={() => setBreathingStep('idle')}
                  className="px-10 py-4 bg-primary text-background-dark rounded-full font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  Return to Home
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
             <div className="flex items-center gap-2 opacity-60">
                <span className="material-symbols-outlined text-xs text-primary filled">volume_up</span>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/80">
                  AI Voice Guidance Active
                </p>
             </div>
             <p className="text-[9px] font-bold text-text-muted/40 uppercase tracking-widest">
                Guided Box Breathing • 4-4-4-4
             </p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="size-12 rounded-full bg-cover bg-center border border-white/10" style={{backgroundImage: "url('https://api.dicebear.com/7.x/avataaars/svg?seed=Alex')"}}></div>
            <div className="absolute bottom-0 right-0 size-3 bg-primary rounded-full border-2 border-background-dark shadow-[0_0_8px_rgba(244,209,37,0.5)]"></div>
          </div>
          <div>
            <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest opacity-60">Good evening,</p>
            <h1 className="text-xl font-bold leading-tight tracking-tight">Alex</h1>
          </div>
        </div>
        <button className="size-11 flex items-center justify-center rounded-full bg-surface-dark/40 text-white/60 hover:text-white transition-colors border border-white/5">
          <span className="material-symbols-outlined text-[26px]">notifications</span>
        </button>
      </header>

      {/* Hero Text */}
      <section className="space-y-1">
        <h2 className="text-[42px] font-extrabold tracking-tight leading-[1.05] text-white">
          Rest is productive <br/>too.
        </h2>
        <h2 className="text-[42px] font-extrabold tracking-tight text-white/10 leading-[1.05]">
          Tomorrow is a <br/>fresh start.
        </h2>
        <p className="text-text-muted/60 font-medium text-[17px] pt-6 leading-relaxed max-w-[280px]">
          It's late, take it easy. You've done <br/>enough for today.
        </p>
      </section>

      {/* Daily Affirmation Card */}
      <div className="bg-[#24221a] rounded-[2.5rem] p-9 border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-5">
           <span className="material-symbols-outlined text-8xl filled">format_quote</span>
        </div>
        <div className="mb-6 relative">
          <span className="material-symbols-outlined text-primary text-[42px] filled">eco</span>
        </div>
        <p className="text-[23px] font-bold leading-[1.4] mb-8 text-white/90 tracking-tight">
          "Almost everything will work again if you unplug it for a few minutes, including you."
        </p>
        <div className="flex items-center gap-3">
          <div className="size-2 rounded-full bg-primary shadow-[0_0_8px_rgba(244,209,37,0.8)]"></div>
          <p className="text-[11px] font-black text-primary uppercase tracking-[0.2em]">Daily Affirmation</p>
        </div>
      </div>

      {/* Energy Slider Section */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[19px] font-extrabold text-white">How is your energy?</h3>
          <span className="text-sm font-bold text-primary px-3 py-1 bg-primary/10 rounded-full">{getEnergyLabel(energy)}</span>
        </div>
        
        <div className="bg-surface-dark/30 rounded-[2rem] p-7 border border-white/5 shadow-inner">
          <div className="relative h-14 flex items-center group">
            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary/40 to-primary transition-all duration-300"
                style={{width: `${energy}%`}}
              ></div>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={energy}
              onChange={(e) => setEnergy(parseInt(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />
            <div 
              className="absolute pointer-events-none size-9 rounded-full bg-white border-[7px] border-[#ede8d5] shadow-[0_0_25px_rgba(244,209,37,0.5)] flex items-center justify-center -ml-4.5 transition-all duration-300 z-10"
              style={{left: `${energy}%`}}
            ></div>
            <div className="absolute top-12 w-full flex justify-between px-1">
              <span className="text-[10px] font-bold text-text-muted/40 uppercase tracking-widest">Drained</span>
              <span className="text-[10px] font-bold text-text-muted/40 uppercase tracking-widest">Okay</span>
              <span className="text-[10px] font-bold text-text-muted/40 uppercase tracking-widest">Wired</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <div className="flex gap-4">
        {[
          { icon: 'airwave', label: 'Breathe', color: 'bg-primary/10 text-primary', action: startBreathingExercise },
          { icon: 'headphones', label: 'Lo-fi', color: 'bg-primary/10 text-primary', action: openLofiPlaylist },
          { icon: 'edit_note', label: 'Journal', color: 'bg-primary/10 text-primary', action: onGoToJournal }
        ].map((action, i) => (
          <button 
            key={i} 
            onClick={action.action}
            className="flex-1 flex flex-col items-center gap-4 p-6 rounded-[2.5rem] bg-surface-dark/40 border border-white/5 hover:border-primary/40 transition-all active:scale-95 group shadow-lg"
          >
            <div className={`size-14 rounded-[1.25rem] flex items-center justify-center ${action.color} group-hover:scale-110 transition-transform shadow-lg`}>
              <span className="material-symbols-outlined text-[30px]">{action.icon}</span>
            </div>
            <span className="text-[12px] font-bold text-text-muted group-hover:text-white transition-colors">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Tomorrow Task Card */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[19px] font-extrabold text-white">Just one thing for tomorrow</h3>
          <button className="text-text-muted/30 hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[28px]">more_horiz</span>
          </button>
        </div>
        
        <div className="bg-surface-dark/40 rounded-[2.5rem] p-7 border border-white/5 flex flex-col gap-7 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-[1.5rem] bg-[#3d6063] flex items-center justify-center shadow-xl border border-white/10 group-hover:scale-105 transition-transform">
               <span className="material-symbols-outlined text-white text-[34px] filled">menu_book</span>
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-primary mb-2">History 101</p>
              <p className="text-lg font-bold leading-tight text-white/95">Read Chapter 4: <br/>The Industrial Revolution</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 h-15 bg-primary text-background-dark rounded-full font-black text-sm uppercase tracking-wider flex items-center justify-center gap-3 shadow-[0_8px_20px_rgba(244,209,37,0.3)] hover:scale-[1.02] active:scale-95 transition-all">
              <span className="material-symbols-outlined filled text-[22px]">check_circle</span>
              Mark as Priority
            </button>
            <button className="size-15 rounded-full bg-white/5 flex items-center justify-center text-text-muted/60 border border-white/5 hover:bg-white/10 hover:text-white transition-all active:scale-90">
              <span className="material-symbols-outlined filled text-[24px]">bedtime</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tomorrow's Schedule Section */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[19px] font-extrabold text-white">Tomorrow's Rhythm</h3>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary">View Full</p>
        </div>
        
        <div className="flex flex-col gap-3">
          {schedule.map((item, idx) => (
            <div 
              key={idx} 
              className={`flex items-center gap-4 p-5 rounded-[2rem] border transition-all ${
                item.special 
                  ? 'bg-primary/10 border-primary/20 shadow-[0_0_20px_rgba(244,209,37,0.1)]' 
                  : 'bg-surface-dark/40 border-white/5'
              }`}
            >
              <div className="w-14 text-center">
                <p className="text-[13px] font-black text-white">{item.time}</p>
                <p className="text-[9px] font-bold text-text-muted/40 uppercase">AM</p>
              </div>
              <div className={`size-10 rounded-xl flex items-center justify-center ${item.special ? 'bg-primary text-background-dark shadow-lg' : 'bg-white/5 text-text-muted'}`}>
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </div>
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${item.special ? 'text-primary' : 'text-white/90'}`}>
                  {item.label}
                </h4>
                <p className="text-[10px] font-medium text-text-muted/60">
                  {item.type === 'break' ? 'University Holiday' : 'Main Campus'}
                </p>
              </div>
              {item.special && (
                <div className="px-3 py-1 bg-primary/20 rounded-full">
                  <span className="text-[9px] font-black text-primary uppercase">Special</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-center gap-3 opacity-40 pt-6 pb-4">
        <span className="material-symbols-outlined text-[18px] filled">bedtime</span>
        <p className="text-[11px] font-black uppercase tracking-[0.3em]">Sleep mode recommended in 20 mins</p>
      </div>

      <div className="h-10"></div>
    </div>
  );
};

export default HomeView;
