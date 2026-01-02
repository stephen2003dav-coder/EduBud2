
import React from 'react';
import { AppView } from '../types';

interface BottomNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { id: AppView.HOME, label: 'Home', icon: 'home' },
    { id: AppView.BUDDY, label: 'Buddy', icon: 'smart_toy' },
    { id: AppView.PULSE, label: 'Pulse', icon: 'bar_chart' },
    { id: AppView.JOURNAL, label: 'Journal', icon: 'edit_note' },
    { id: AppView.PROFILE, label: 'Profile', icon: 'person' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] px-4 pb-6 pointer-events-none">
      <div className="max-w-[420px] mx-auto relative pointer-events-auto">
        {/* Navbar Container - Pill Shape with high blur and subtle border */}
        <div className="bg-surface-dark/90 backdrop-blur-3xl border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.4)] rounded-[2.5rem] flex items-center justify-between px-6 h-[82px]">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-300 w-16 relative ${
                  isActive ? 'text-primary' : 'text-text-muted/60 hover:text-white'
                }`}
              >
                {isActive && (
                  <div className="absolute -top-1 w-8 h-0.5 bg-primary rounded-full shadow-[0_0_8px_rgba(244,209,37,0.5)] animate-pulse"></div>
                )}
                <span className={`material-symbols-outlined text-[26px] transition-transform duration-300 ${isActive ? 'filled scale-110' : ''}`}>
                  {item.icon}
                </span>
                <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BottomNav;
