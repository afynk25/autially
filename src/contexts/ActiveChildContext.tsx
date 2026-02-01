import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useFirestoreProfile, ChildProfile } from '@/hooks/useFirestoreProfile';

interface ActiveChildContextType {
  // Active child data
  activeChild: ChildProfile | null;
  activeChildId: string | null;
  hasActiveChild: boolean;
  
  // Loading and error states
  isLoading: boolean;
  error: string | null;
  
  // Actions
  refreshChild: () => Promise<void>;
  
  // Guard component helper
  requiresChild: boolean;
}

// Default context value for safety
const defaultContextValue: ActiveChildContextType = {
  activeChild: null,
  activeChildId: null,
  hasActiveChild: false,
  isLoading: true,
  error: null,
  refreshChild: async () => {},
  requiresChild: false,
};

const ActiveChildContext = createContext<ActiveChildContextType>(defaultContextValue);

export const ActiveChildProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { profile, loading: profileLoading, reloadProfile, error: profileError } = useFirestoreProfile();
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  // Derive active child from Firestore profile with null-safety
  const activeChild = profile?.child?.name ? profile.child : null;
  const hasActiveChild = Boolean(activeChild?.name?.trim());

  // Generate a stable ID for the active child (using parent UID + child name as composite key)
  useEffect(() => {
    if (hasActiveChild && profile?.parent?.uid) {
      // Create a stable ID for the child
      const childId = `${profile.parent.uid}_child`;
      setActiveChildId(childId);
    } else {
      setActiveChildId(null);
    }
  }, [hasActiveChild, profile?.parent?.uid, profile?.child?.name]);

  // CRITICAL: Refresh child by reloading the entire profile from Firestore
  // This ensures all components using hasActiveChild get updated state
  const refreshChild = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      await reloadProfile();
    } catch (err) {
      console.error('Failed to refresh child profile:', err);
      setRefreshError(err instanceof Error ? err.message : 'Failed to refresh profile');
    } finally {
      setIsRefreshing(false);
    }
  }, [reloadProfile]);

  // Combined loading state (initial load or manual refresh)
  const isLoading = profileLoading || isRefreshing;
  
  // Combined error state
  const error = profileError || refreshError;

  const value: ActiveChildContextType = {
    activeChild,
    activeChildId,
    hasActiveChild,
    isLoading,
    error,
    refreshChild,
    requiresChild: !isLoading && !hasActiveChild,
  };

  return (
    <ActiveChildContext.Provider value={value}>
      {children}
    </ActiveChildContext.Provider>
  );
};

// Safe hook that never throws - always returns context (with defaults if not in provider)
export const useActiveChild = (): ActiveChildContextType => {
  return useContext(ActiveChildContext);
};

// Helper hook for features that require child - returns null safely instead of throwing
export const useRequiredActiveChild = (): { child: ChildProfile; childId: string } | null => {
  const { activeChild, activeChildId, hasActiveChild } = useActiveChild();
  
  if (!hasActiveChild || !activeChild || !activeChildId) {
    return null;
  }
  
  return { child: activeChild, childId: activeChildId };
};
