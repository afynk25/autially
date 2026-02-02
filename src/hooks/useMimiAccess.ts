import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

interface MimiAccessState {
  isLoading: boolean;
  hasChildProfile: boolean;
  hasCredits: boolean;
  dailyCredits: number;
  maxDailyCredits: number;
  subscription: 'free' | 'basic' | 'expert' | 'expert_plus';
  error: string | null;
}

/**
 * Hook to check Mimi AI access directly from Firestore database.
 * This bypasses local state/cache to ensure accurate access control.
 * 
 * Rules:
 * - Free users: 3 questions/day, requires 1+ completed child profile
 * - Paid users: Unlimited or higher credits, requires 1+ completed child profile
 */
export const useMimiAccess = () => {
  const { user: authUser } = useAuth();
  const [state, setState] = useState<MimiAccessState>({
    isLoading: true,
    hasChildProfile: false,
    hasCredits: false,
    dailyCredits: 0,
    maxDailyCredits: 3,
    subscription: 'free',
    error: null,
  });

  const checkAccess = useCallback(async () => {
    if (!authUser?.uid) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        hasChildProfile: false,
        hasCredits: false,
        error: 'Not authenticated',
      }));
      return;
    }

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Fetch profile directly from Firestore (source of truth)
      const docRef = doc(db, 'profiles', authUser.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          hasChildProfile: false,
          hasCredits: false,
          error: null,
        }));
        return;
      }

      const data = docSnap.data();
      
      // Check if child profile exists and has a name (minimum requirement)
      const childProfile = data?.child;
      const hasValidChildProfile = Boolean(
        childProfile && 
        typeof childProfile.name === 'string' && 
        childProfile.name.trim().length > 0
      );

      // Get subscription and credits info
      const subscription = data?.subscription || 'free';
      const dailyCredits = data?.dailyCredits ?? 3;
      const maxDailyCredits = data?.maxDailyCredits ?? 3;
      
      // Unlimited plans always have credits
      const isUnlimited = subscription === 'expert' || subscription === 'expert_plus';
      const hasCredits = isUnlimited || dailyCredits > 0;

      setState({
        isLoading: false,
        hasChildProfile: hasValidChildProfile,
        hasCredits,
        dailyCredits,
        maxDailyCredits,
        subscription,
        error: null,
      });
    } catch (err) {
      console.error('Error checking Mimi access:', err);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to verify access',
      }));
    }
  }, [authUser?.uid]);

  // Check access on mount and when auth changes
  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  // Expose refresh function for post-save updates
  const refreshAccess = useCallback(async () => {
    await checkAccess();
  }, [checkAccess]);

  return {
    ...state,
    refreshAccess,
    // Computed: can access Mimi if has child profile
    canAccessMimi: state.hasChildProfile,
  };
};
