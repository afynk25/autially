import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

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

export interface FirestoreProfile {
  parent: ParentProfile;
  child: ChildProfile;
  subscription: 'free' | 'basic' | 'expert';
  dailyCredits: number;
  maxDailyCredits: number;
  createdAt?: Date;
  updatedAt?: Date;
}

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
  dailyCredits: 3,
  maxDailyCredits: 3,
};

export const useFirestoreProfile = () => {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState<FirestoreProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load profile from Firestore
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
        setProfile({
          ...defaultProfile,
          ...data,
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
        });
      } else {
        // Create initial profile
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
        };
        
        await setDoc(docRef, {
          ...initialProfile,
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

  // Update child profile
  const updateChildProfile = async (data: Partial<ChildProfile>): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      await updateDoc(docRef, {
        child: { ...profile.child, ...data },
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        child: { ...prev.child, ...data },
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating child profile:', err);
      return false;
    }
  };

  // Update subscription and credits
  const updateSubscription = async (
    subscription: 'free' | 'basic' | 'expert',
    dailyCredits: number,
    maxDailyCredits: number
  ): Promise<boolean> => {
    if (!authUser?.uid) return false;

    try {
      const docRef = doc(db, 'profiles', authUser.uid);
      await updateDoc(docRef, {
        subscription,
        dailyCredits,
        maxDailyCredits,
        updatedAt: serverTimestamp(),
      });
      
      setProfile(prev => ({
        ...prev,
        subscription,
        dailyCredits,
        maxDailyCredits,
      }));
      
      return true;
    } catch (err) {
      console.error('Error updating subscription:', err);
      return false;
    }
  };

  return {
    profile,
    loading,
    error,
    updateParentProfile,
    updateChildProfile,
    updateSubscription,
    reloadProfile: loadProfile,
  };
};
