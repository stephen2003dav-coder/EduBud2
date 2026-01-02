
export enum AppView {
  HOME = 'HOME',
  BUDDY = 'BUDDY',
  PULSE = 'PULSE',
  JOURNAL = 'JOURNAL',
  PROFILE = 'PROFILE'
}

export interface Subject {
  id: string;
  name: string;
  course: string;
  status: 'Steady' | 'Rising' | 'Needs Focus';
  lastUpdate: string;
  progress: number;
  insight: string;
  color: string;
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  type: 'academic' | 'wellbeing' | 'social';
  icon: string;
  color?: string;
}

export interface Goal {
  id: string;
  text: string;
  timeframe: 'short' | 'long';
  completed: boolean;
  progress: number; // 0-100
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
