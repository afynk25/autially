// SPDX-License-Identifier: MIT
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CalmModeContextType {
  isCalmMode: boolean;
  toggleCalmMode: () => void;
  setCalmMode: (value: boolean) => void;
}

const CalmModeContext = createContext<CalmModeContextType | undefined>(undefined);

export const CalmModeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isCalmMode, setIsCalmMode] = useState(() => {
    const saved = localStorage.getItem('autiAlly-calmMode');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('autiAlly-calmMode', String(isCalmMode));
    
    // Apply calm-mode class to root element
    if (isCalmMode) {
      document.documentElement.classList.add('calm-mode');
    } else {
      document.documentElement.classList.remove('calm-mode');
    }
  }, [isCalmMode]);

  const toggleCalmMode = () => setIsCalmMode(prev => !prev);
  const setCalmMode = (value: boolean) => setIsCalmMode(value);

  return (
    <CalmModeContext.Provider value={{ isCalmMode, toggleCalmMode, setCalmMode }}>
      {children}
    </CalmModeContext.Provider>
  );
};

export const useCalmMode = (): CalmModeContextType => {
  const context = useContext(CalmModeContext);
  if (!context) {
    throw new Error('useCalmMode must be used within a CalmModeProvider');
  }
  return context;
};
