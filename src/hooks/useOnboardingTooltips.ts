import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export type TooltipScreen = 'home' | 'mimi' | 'modules' | 'schedule' | 'profile';

interface OnboardingState {
  completedTooltips: TooltipScreen[];
  completedAt: Record<TooltipScreen, Date | null>;
}

const defaultState: OnboardingState = {
  completedTooltips: [],
  completedAt: {
    home: null,
    mimi: null,
    modules: null,
    schedule: null,
    profile: null,
  },
};

export const useOnboardingTooltips = () => {
  const { user } = useAuth();
  const [state, setState] = useState<OnboardingState>(defaultState);
  const [loading, setLoading] = useState(true);

  // Load onboarding state from Firestore
  useEffect(() => {
    const loadOnboardingState = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'onboarding', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setState({
            completedTooltips: data.completedTooltips || [],
            completedAt: data.completedAt || defaultState.completedAt,
          });
        } else {
          // Create initial onboarding document
          await setDoc(docRef, {
            userId: user.uid,
            completedTooltips: [],
            completedAt: {},
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        console.error('Error loading onboarding state:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOnboardingState();
  }, [user?.uid]);

  // Check if a tooltip should be shown for a screen
  const shouldShowTooltip = useCallback(
    (screen: TooltipScreen): boolean => {
      if (loading || !user?.uid) return false;
      return !state.completedTooltips.includes(screen);
    },
    [state.completedTooltips, loading, user?.uid]
  );

  // Mark a tooltip as completed
  const completeTooltip = useCallback(
    async (screen: TooltipScreen) => {
      if (!user?.uid || state.completedTooltips.includes(screen)) return;

      try {
        const docRef = doc(db, 'onboarding', user.uid);
        const newCompletedTooltips = [...state.completedTooltips, screen];
        const newCompletedAt = {
          ...state.completedAt,
          [screen]: new Date(),
        };

        await updateDoc(docRef, {
          completedTooltips: newCompletedTooltips,
          completedAt: newCompletedAt,
          updatedAt: serverTimestamp(),
        });

        setState({
          completedTooltips: newCompletedTooltips,
          completedAt: newCompletedAt,
        });
      } catch (error) {
        console.error('Error completing tooltip:', error);
      }
    },
    [user?.uid, state.completedTooltips, state.completedAt]
  );

  // Skip all tooltips
  const skipAllTooltips = useCallback(async () => {
    if (!user?.uid) return;

    const allScreens: TooltipScreen[] = ['home', 'mimi', 'modules', 'schedule', 'profile'];
    const now = new Date();

    try {
      const docRef = doc(db, 'onboarding', user.uid);
      const completedAt: Record<TooltipScreen, Date> = {
        home: now,
        mimi: now,
        modules: now,
        schedule: now,
        profile: now,
      };

      await updateDoc(docRef, {
        completedTooltips: allScreens,
        completedAt,
        updatedAt: serverTimestamp(),
      });

      setState({
        completedTooltips: allScreens,
        completedAt,
      });
    } catch (error) {
      console.error('Error skipping all tooltips:', error);
    }
  }, [user?.uid]);

  return {
    shouldShowTooltip,
    completeTooltip,
    skipAllTooltips,
    loading,
    completedTooltips: state.completedTooltips,
  };
};
