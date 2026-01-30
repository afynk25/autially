import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { isUnlimitedPlan } from '@/lib/subscription';

export interface ParentProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  photoURL: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  dateOfBirth: string;
  notes: string;
  sensoryPreferences: string;
  triggers: string;
  calmingStrategies: string;
  photoURL: string;
}

export interface NotificationPreferences {
  permissionAsked: boolean;
  permissionGranted: boolean;
  permissionDenied: boolean;
  lastAskedAt?: Timestamp | null;
}

export type AppRole = 'free' | 'expert' | 'expert_plus' | 'creator' | 'admin';

export interface FirestoreProfile {
  parent: ParentProfile;
  child: ChildProfile;
  subscription: 'free' | 'basic' | 'expert' | 'expert_plus';
  role?: AppRole;
  subscriptionStartDate?: Timestamp | null;
  subscriptionEndDate?: Timestamp | null;
  dailyCredits: number;
  maxDailyCredits: number;
  lastCreditReset?: Timestamp | null;
  language?: 'bm' | 'en';
  notificationPreferences?: NotificationPreferences;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Credit limits per subscription tier
const SUBSCRIPTION_CREDITS = {
  free: 3,
  basic: 20,
  expert: 999,      // Unlimited
  expert_plus: 999, // Unlimited
};

const defaultNotificationPreferences: NotificationPreferences = {
  permissionAsked: false,
  permissionGranted: false,
  permissionDenied: false,
  lastAskedAt: null,
};

const defaultProfile: FirestoreProfile = {
  parent: {
    uid: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    photoURL: '',
  },
  child: {
    name: '',
    age: 0,
    dateOfBirth: '',
    notes: '',
    sensoryPreferences: '',
    triggers: '',
    calmingStrategies: '',
    photoURL: '',
  },
  subscription: 'free',
  subscriptionStartDate: null,
  subscriptionEndDate: null,
  dailyCredits: 3,
  maxDailyCredits: 3,
  lastCreditReset: null,
  language: 'bm',
  notificationPreferences: defaultNotificationPreferences,
};

// Check if subscription has expired
const isSubscriptionExpired = (endDate: Timestamp | null | undefined): boolean => {
  if (!endDate) return false; // Free plan has no end date
  const now = new Date();
  return now > endDate.toDate();
};

// Get days until subscription expires
const getDaysUntilExpiry = (endDate: Timestamp | null | undefined): number | null => {
  if (!endDate) return null;
  const now = new Date();
  const end = endDate.toDate();
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Check if credits should be reset (new day in user's timezone)
const shouldResetCredits = (lastReset: Timestamp | null | undefined): boolean => {
  if (!lastReset) return true;
  
  const lastResetDate = lastReset.toDate();
  const now = new Date();
  
  // Compare dates (ignoring time)
  const lastResetDay = new Date(lastResetDate.getFullYear(), lastResetDate.getMonth(), lastResetDate.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  return today > lastResetDay;
};

export const useFirestoreProfile = () => {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState<FirestoreProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [daysUntilExpiry, setDaysUntilExpiry] = useState<number | null>(null);

  // Load profile from Firestore with credit reset and subscription expiry check
  const loadProfile = useCallback(async () => {
    if (!authUser?.uid) {
      setProfile(defaultProfile);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const docRef = doc(db, 'profiles', authUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data() as FirestoreProfile;
        
        // Check if subscription has expired (for paid plans)
        const subscriptionExpired = data.subscription !== 'free' && isSubscriptionExpired(data.subscriptionEndDate);
        
        // Calculate days until expiry for reminders
        const daysLeft = getDaysUntilExpiry(data.subscriptionEndDate);
        setDaysUntilExpiry(daysLeft);
        
        // Determine effective subscription (downgrade if expired)
        const effectiveSubscription = subscriptionExpired ? 'free' : data.subscription;
        const maxCredits = SUBSCRIPTION_CREDITS[effectiveSubscription] || 3;
        
        let updatedProfile = {
          ...defaultProfile,
          ...data,
          subscription: effectiveSubscription,
          parent: {
            ...defaultProfile.parent,
            ...data.parent,
            uid: authUser.uid,
            email: authUser.email || data.parent?.email || '',
          },
          child: {
            ...defaultProfile.child,
            ...data.child,
          },
          maxDailyCredits: maxCredits,
        };

        // If subscription expired, update Firestore to reflect downgrade
        if (subscriptionExpired) {
          await updateDoc(docRef, {
            subscription: 'free',
            dailyCredits: maxCredits,
            maxDailyCredits: maxCredits,
            updatedAt: serverTimestamp(),
          });
          updatedProfile.dailyCredits = maxCredits;
          setDaysUntilExpiry(null);
        }
        
        // Check if credits need to be reset (daily reset)
        const needsReset = shouldResetCredits(data.lastCreditReset);
        
        if (needsReset && !subscriptionExpired) {
          updatedProfile = {
            ...updatedProfile,
            dailyCredits: maxCredits,
          };
          
          // Update Firestore with reset credits
          await updateDoc(docRef, {
            dailyCredits: maxCredits,
            maxDailyCredits: maxCredits,
            lastCreditReset: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        setProfile(updatedProfile);
      } else {
        // Create initial profile
        const maxCredits = SUBSCRIPTION_CREDITS.free;
        const initialProfile: FirestoreProfile = {
          ...defaultProfile,
          parent: {
            uid: authUser.uid,
            name: authUser.displayName || '',
            email: authUser.email || '',
            phone: '',
            address: '',
            photoURL: authUser.photoURL || '',
          },
          dailyCredits: maxCredits,
          maxDailyCredits: maxCredits,
        };
        
        await setDoc(docRef, {
          ...initialProfile,
          lastCreditReset: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        
        setProfile(initialProfile);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Update parent profile
  const updateParentProfile = async (data: Partial<ParentProfile>): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      await updateDoc(docRef, {
        parent: { ...profile.parent, ...data },
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        parent: { ...prev.parent, ...data },
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating parent profile:', err);
      return false;
    }
  };

  // Update child profile - works for ALL users regardless of subscription/role
  const updateChildProfile = async (data: Partial<ChildProfile>): Promise<boolean> => {
    if (!authUser?.uid) {
      console.error('Cannot update child profile: No authenticated user');
      return false;
    }

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      
      // Merge with existing child data, ensuring all fields are preserved
      const updatedChild = {
        ...defaultProfile.child,
        ...profile.child,
        ...data,
      };
      
      await updateDoc(docRef, {
        child: updatedChild,
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        child: updatedChild,
      }));
      
      console.log('Child profile updated successfully for user:', authUser.uid);
      return true;
    } catch (err) {
      // Log detailed error for debugging
      console.error('Error updating child profile:', err);
      if (err instanceof Error) {
        console.error('Error message:', err.message);
      }
      return false;
    }
  };

  // Use a credit
  const useCredit = async (): Promise<boolean> => {
    if (!authUser?.uid) return false;
    
    // Unlimited plan users have unlimited credits - no tracking needed
    if (isUnlimitedPlan(profile.subscription)) {
      return true;
    }

    // Check if user has credits
    if (profile.dailyCredits <= 0) {
      return false;
    }

    try {
      const newCredits = profile.dailyCredits - 1;
      const docRef = doc(db, 'profiles', authUser.uid);
      
      await updateDoc(docRef, {
        dailyCredits: newCredits,
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        dailyCredits: newCredits,
      }));
      
      return true;
    } catch (err) {
      console.error('Error using credit:', err);
      return false;
    }
  };

  // Update subscription with 30-day validity period
  const updateSubscription = async (
    subscription: 'free' | 'basic' | 'expert'
  ): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const maxCredits = SUBSCRIPTION_CREDITS[subscription];
      const docRef = doc(db, 'profiles', authUser.uid);
      
      // For paid plans, set 30-day validity
      const now = new Date();
      const endDate = subscription !== 'free' 
        ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        : null;
      
      const updateData: Record<string, unknown> = {
        subscription,
        dailyCredits: maxCredits,
        maxDailyCredits: maxCredits,
        lastCreditReset: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      // Only set dates for paid plans
      if (subscription !== 'free') {
        updateData.subscriptionStartDate = serverTimestamp();
        updateData.subscriptionEndDate = Timestamp.fromDate(endDate!);
        setDaysUntilExpiry(30);
      } else {
        updateData.subscriptionStartDate = null;
        updateData.subscriptionEndDate = null;
        setDaysUntilExpiry(null);
      }
      
      await updateDoc(docRef, updateData);
      
      setProfile(prev => ({
        ...prev,
        subscription,
        dailyCredits: maxCredits,
        maxDailyCredits: maxCredits,
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating subscription:', err);
      return false;
    }
  };

  // Update language preference
  const updateLanguage = async (language: 'bm' | 'en'): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      await updateDoc(docRef, {
        language,
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        language,
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating language:', err);
      return false;
    }
  };

  // Update notification preferences
  const updateNotificationPreferences = async (prefs: Partial<NotificationPreferences>): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      const currentPrefs = profile.notificationPreferences || {
        permissionAsked: false,
        permissionGranted: false,
        permissionDenied: false,
        lastAskedAt: null,
      };
      
      const updatedPrefs = {
        ...currentPrefs,
        ...prefs,
        lastAskedAt: serverTimestamp(),
      };
      
      await updateDoc(docRef, {
        notificationPreferences: updatedPrefs,
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        notificationPreferences: {
          ...currentPrefs,
          ...prefs,
        },
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating notification preferences:', err);
      return false;
    }
  };

  // Check if user has credits available - unlimited plans always have credits
  const hasCredits = isUnlimitedPlan(profile.subscription) || profile.dailyCredits > 0;

  // Get user role (default to 'free' if not set)
  const role: AppRole = profile.role || 'free';
  
  // Role check helpers
  const isAdmin = role === 'admin';
  const isCreator = role === 'creator' || role === 'admin';

  return {
    profile,
    loading,
    error,
    hasCredits,
    daysUntilExpiry,
    role,
    isAdmin,
    isCreator,
    updateParentProfile,
    updateChildProfile,
    updateSubscription,
    updateLanguage,
    updateNotificationPreferences,
    useCredit,
    reloadProfile: loadProfile,
  };
};
