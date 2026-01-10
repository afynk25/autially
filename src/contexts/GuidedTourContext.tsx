import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export type TourStep = 'home' | 'mimi' | 'modules' | 'schedule' | 'profile';

const TOUR_STEPS: TourStep[] = ['home', 'mimi', 'modules', 'schedule', 'profile'];

const STEP_ROUTES: Record<TourStep, string> = {
  home: '/',
  mimi: '/mimi',
  modules: '/modules',
  schedule: '/schedule',
  profile: '/profile',
};

interface GuidedTourContextType {
  isActive: boolean;
  currentStep: number;
  currentStepName: TourStep;
  totalSteps: number;
  hasCompletedTour: boolean;
  loading: boolean;
  startTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  completeTour: () => Promise<void>;
}

const GuidedTourContext = createContext<GuidedTourContextType | undefined>(undefined);

export const useGuidedTour = (): GuidedTourContextType => {
  const context = useContext(GuidedTourContext);
  if (!context) {
    throw new Error('useGuidedTour must be used within a GuidedTourProvider');
  }
  return context;
};

interface GuidedTourProviderProps {
  children: ReactNode;
}

export const GuidedTourProvider: React.FC<GuidedTourProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompletedTour, setHasCompletedTour] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load tour state from Firestore
  useEffect(() => {
    const loadTourState = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'guidedTour', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setHasCompletedTour(data.hasCompletedTour || false);
        } else {
          await setDoc(docRef, {
            userId: user.uid,
            hasCompletedTour: false,
            completedAt: null,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        console.error('Error loading tour state:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTourState();
  }, [user?.uid]);

  const startTour = useCallback(() => {
    setIsActive(true);
    setCurrentStep(0);
    navigate('/');
  }, [navigate]);

  const completeTour = useCallback(async () => {
    if (!user?.uid) {
      setIsActive(false);
      setCurrentStep(0);
      return;
    }

    try {
      const docRef = doc(db, 'guidedTour', user.uid);
      await updateDoc(docRef, {
        hasCompletedTour: true,
        completedAt: serverTimestamp(),
      });

      setIsActive(false);
      setCurrentStep(0);
      setHasCompletedTour(true);
    } catch (error) {
      console.error('Error completing tour:', error);
      setIsActive(false);
      setCurrentStep(0);
    }
  }, [user?.uid]);

  const nextStep = useCallback(() => {
    const nextStepIndex = currentStep + 1;
    
    if (nextStepIndex >= TOUR_STEPS.length) {
      completeTour();
      return;
    }

    setCurrentStep(nextStepIndex);
    navigate(STEP_ROUTES[TOUR_STEPS[nextStepIndex]]);
  }, [currentStep, navigate, completeTour]);

  const previousStep = useCallback(() => {
    if (currentStep <= 0) return;

    const prevStepIndex = currentStep - 1;
    setCurrentStep(prevStepIndex);
    navigate(STEP_ROUTES[TOUR_STEPS[prevStepIndex]]);
  }, [currentStep, navigate]);


  const skipTour = useCallback(() => {
    setIsActive(false);
    setCurrentStep(0);
  }, []);

  const getCurrentStepName = (): TourStep => {
    return TOUR_STEPS[currentStep];
  };

  return (
    <GuidedTourContext.Provider
      value={{
        isActive,
        currentStep,
        currentStepName: getCurrentStepName(),
        totalSteps: TOUR_STEPS.length,
        hasCompletedTour,
        loading,
        startTour,
        nextStep,
        previousStep,
        skipTour,
        completeTour,
      }}
    >
      {children}
    </GuidedTourContext.Provider>
  );
};
