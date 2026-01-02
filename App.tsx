
import React, { useState, useEffect } from 'react';
import { AppView, Task, Subject, Goal } from './types';
import HomeView from './views/HomeView';
import PulseView from './views/PulseView';
import JournalView from './views/JournalView';
import ProfileView from './views/ProfileView';
import BuddyView from './views/BuddyView';
import BottomNav from './components/BottomNav';
import SupportModal from './components/SupportModal';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't1', icon: 'self_improvement', title: 'Take a deep breath', description: '2 min breathing exercise', completed: false, type: 'wellbeing', color: 'bg-primary/10 text-primary' },
    { id: 't2', icon: 'menu_book', title: 'Review History notes', description: 'Chapter 4 - The Industrial Revolution', completed: true, type: 'academic', color: 'bg-white/5 text-text-muted' },
    { id: 't3', icon: 'chat_bubble', title: 'Text Mom back', description: 'She sent a photo of the cat', completed: false, type: 'social', color: 'bg-white/5 text-text-muted' },
  ]);

  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 's1', name: 'Mathematics', course: 'Calculus II', lastUpdate: 'Today', status: 'Steady', icon: 'calculate', color: 'text-primary', progress: 85, insight: 'Steady means you\'re holding your ground. Consistent participation is key.' },
    { id: 's2', name: 'World History', course: 'Modern Europe', lastUpdate: '2 days ago', status: 'Rising', icon: 'history_edu', color: 'text-[#c5ff4a]', progress: 92, insight: 'You\'re gaining momentum! Recent essays showed deep engagement.' },
    { id: 's3', name: 'Literature', course: 'Classic Novels', lastUpdate: 'Yesterday', status: 'Needs Focus', icon: 'book_2', color: 'text-orange-400', progress: 45, insight: 'A little focus here will go a long way. Try a study group session.' },
  ]);

  const [goals, setGoals] = useState<Goal[]>([
    { id: 'g1', text: 'Maintain 3.8 GPA this semester', timeframe: 'short', completed: false, progress: 75 },
    { id: 'g2', text: 'Apply for summer internships', timeframe: 'short', completed: true, progress: 100 },
    { id: 'g3', text: 'Graduate with Honors', timeframe: 'long', completed: false, progress: 60 },
  ]);

  // Auto-scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.HOME:
        return <HomeView 
          onOpenSupport={() => setIsSupportOpen(true)} 
          tasks={tasks} 
          onToggleTask={toggleTask} 
          onGoToBuddy={() => setCurrentView(AppView.BUDDY)}
          onGoToJournal={() => setCurrentView(AppView.JOURNAL)}
        />;
      case AppView.BUDDY:
        return <BuddyView subjects={subjects} goals={goals} />;
      case AppView.PULSE:
        return <PulseView subjects={subjects} setSubjects={setSubjects} />;
      case AppView.JOURNAL:
        return <JournalView onDone={() => setCurrentView(AppView.HOME)} />;
      case AppView.PROFILE:
        return <ProfileView goals={goals} setGoals={setGoals} />;
      default:
        return <HomeView 
          onOpenSupport={() => setIsSupportOpen(true)} 
          tasks={tasks} 
          onToggleTask={toggleTask} 
          onGoToBuddy={() => setCurrentView(AppView.BUDDY)}
          onGoToJournal={() => setCurrentView(AppView.JOURNAL)}
        />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#181711] text-white max-w-md mx-auto shadow-2xl flex flex-col overflow-hidden selection:bg-primary/30">
      {/* Subtle Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-20%] w-[100%] h-[60%] bg-primary/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-20%] w-[80%] h-[50%] bg-primary/3 rounded-full blur-[100px]"></div>
      </div>

      <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        {renderView()}
      </main>

      <BottomNav currentView={currentView} onNavigate={setCurrentView} />
      
      {isSupportOpen && <SupportModal onClose={() => setIsSupportOpen(false)} />}
    </div>
  );
};

export default App;
