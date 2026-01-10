import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { isUnlimitedPlan } from '@/lib/subscription';

interface MoodEntry {
  id: string;
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  notes: string;
  behaviors: string[];
}

interface ScheduleTask {
  id: string;
  title: string;
  titleBm: string;
  time: string;
  icon: string;
  completed: boolean;
  category: 'school' | 'therapy' | 'meal' | 'bath' | 'sleep' | 'play';
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  childName: string;
  childAge: number;
  childDateOfBirth?: string;
  childNotes?: string;
  sensoryPreferences?: string;
  triggers?: string;
  calmingStrategies?: string;
  subscription: 'free' | 'basic' | 'expert';
  dailyCredits: number;
  maxDailyCredits: number;
}

interface AppContextType {
  // User
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  
  // Mood logs
  moodLogs: MoodEntry[];
  addMoodLog: (entry: Omit<MoodEntry, 'id'>) => void;
  getTodayMood: () => MoodEntry | undefined;
  
  // Schedule
  schedule: ScheduleTask[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleTask[]>>;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<ScheduleTask, 'id'>) => void;
  
  // Chat
  chatHistory: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  
  // Credits
  useCredit: () => boolean;
  hasCredits: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultUser: UserProfile = {
  name: '',
  email: '',
  phone: '',
  address: '',
  childName: '',
  childAge: 0,
  childDateOfBirth: '',
  childNotes: '',
  sensoryPreferences: '',
  triggers: '',
  calmingStrategies: '',
  subscription: 'free',
  dailyCredits: 3,
  maxDailyCredits: 3,
};

const defaultSchedule: ScheduleTask[] = [
  { id: '1', title: 'Wake Up', titleBm: 'Bangun Tidur', time: '07:00', icon: 'sun', completed: true, category: 'sleep' },
  { id: '2', title: 'Breakfast', titleBm: 'Sarapan', time: '07:30', icon: 'utensils', completed: true, category: 'meal' },
  { id: '3', title: 'School', titleBm: 'Sekolah', time: '08:00', icon: 'graduation-cap', completed: false, category: 'school' },
  { id: '4', title: 'Lunch', titleBm: 'Makan Tengah Hari', time: '12:00', icon: 'utensils', completed: false, category: 'meal' },
  { id: '5', title: 'Therapy', titleBm: 'Terapi', time: '14:00', icon: 'heart', completed: false, category: 'therapy' },
  { id: '6', title: 'Play Time', titleBm: 'Waktu Bermain', time: '16:00', icon: 'gamepad-2', completed: false, category: 'play' },
  { id: '7', title: 'Dinner', titleBm: 'Makan Malam', time: '18:00', icon: 'utensils', completed: false, category: 'meal' },
  { id: '8', title: 'Bath Time', titleBm: 'Waktu Mandi', time: '19:00', icon: 'bath', completed: false, category: 'bath' },
  { id: '9', title: 'Bedtime', titleBm: 'Tidur', time: '20:00', icon: 'moon', completed: false, category: 'sleep' },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [moodLogs, setMoodLogs] = useState<MoodEntry[]>([]);
  const [schedule, setSchedule] = useState<ScheduleTask[]>(defaultSchedule);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const addMoodLog = (entry: Omit<MoodEntry, 'id'>) => {
    const newEntry: MoodEntry = {
      ...entry,
      id: Date.now().toString(),
    };
    setMoodLogs(prev => [...prev, newEntry]);
  };

  const getTodayMood = (): MoodEntry | undefined => {
    const today = new Date().toISOString().split('T')[0];
    return moodLogs.find(log => log.date === today);
  };

  const toggleTask = (taskId: string) => {
    setSchedule(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const addTask = (task: Omit<ScheduleTask, 'id'>) => {
    const newTask: ScheduleTask = {
      ...task,
      id: Date.now().toString(),
    };
    setSchedule(prev => [...prev, newTask].sort((a, b) => a.time.localeCompare(b.time)));
  };

  const addMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setChatHistory(prev => [...prev, newMessage]);
  };

  const clearChat = () => {
    setChatHistory([]);
  };

  const useCredit = (): boolean => {
    // Unlimited plan users never consume credits
    if (isUnlimitedPlan(user.subscription)) {
      return true;
    }
    if (user.dailyCredits > 0) {
      setUser(prev => ({ ...prev, dailyCredits: prev.dailyCredits - 1 }));
      return true;
    }
    return false;
  };

  // Unlimited plan users always have credits
  const hasCredits = isUnlimitedPlan(user.subscription) || user.dailyCredits > 0;

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        moodLogs,
        addMoodLog,
        getTodayMood,
        schedule,
        setSchedule,
        toggleTask,
        addTask,
        chatHistory,
        addMessage,
        clearChat,
        useCredit,
        hasCredits,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
