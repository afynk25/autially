import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useFirestoreProfile, ChildProfile } from '@/hooks/useFirestoreProfile';

interface ActiveChildContextType {
  // Active child data
  activeChild: ChildProfile | null;
  activeChildId: string | null;
  hasActiveChild: boolean;
  
  // Loading state
  isLoading: boolean;
  
  // Actions
  refreshChild: () => Promise<void>;
  
  // Guard component helper
  requiresChild: boolean;
}

const ActiveChildContext = createContext<ActiveChildContextType | undefined>(undefined);

export const ActiveChildProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { profile, loading: profileLoading, reloadProfile } = useFirestoreProfile();
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Derive active child from Firestore profile
  // Currently single-child model - uses profile.child directly
  const activeChild = profile.child.name ? profile.child : null;
  const hasActiveChild = Boolean(activeChild?.name?.trim());

  // Generate a stable ID for the active child (using parent UID + child name as composite key)
  useEffect(() => {
    if (hasActiveChild && profile.parent.uid) {
      // Create a stable ID for the child
      const childId = `${profile.parent.uid}_child`;
      setActiveChildId(childId);
    } else {
      setActiveChildId(null);
    }
  }, [hasActiveChild, profile.parent.uid, profile.child.name]);

  // CRITICAL: Refresh child by reloading the entire profile from Firestore
  // This ensures all components using hasActiveChild get updated state
  const refreshChild = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await reloadProfile();
    } finally {
      setIsRefreshing(false);
    }
  }, [reloadProfile]);

  // Combined loading state (initial load or manual refresh)
  const isLoading = profileLoading || isRefreshing;

  const value: ActiveChildContextType = {
    activeChild,
    activeChildId,
    hasActiveChild,
    isLoading,
    refreshChild,
    requiresChild: !isLoading && !hasActiveChild,
  };

  return (
    <ActiveChildContext.Provider value={value}>
      {children}
    </ActiveChildContext.Provider>
  );
};

export const useActiveChild = (): ActiveChildContextType => {
  const context = useContext(ActiveChildContext);
  if (!context) {
    throw new Error('useActiveChild must be used within an ActiveChildProvider');
  }
  return context;
};

// Helper hook that throws if no active child (for use in features that require it)
export const useRequiredActiveChild = (): { child: ChildProfile; childId: string } => {
  const { activeChild, activeChildId, hasActiveChild } = useActiveChild();
  
  if (!hasActiveChild || !activeChild || !activeChildId) {
    throw new Error('This feature requires an active child profile');
  }
  
  return { child: activeChild, childId: activeChildId };
};
