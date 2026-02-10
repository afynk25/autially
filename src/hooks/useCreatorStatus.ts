import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export interface CreatorDoc {
  userId: string;
  role: string;
  status: string;
  agreedToEthics: boolean;
  createdAt: any;
}

/**
 * Reads creators/{userId} from Firestore as the single source of truth
 * for whether a user is an approved creator.
 */
export const useCreatorStatus = () => {
  const { user } = useAuth();
  const [creatorDoc, setCreatorDoc] = useState<CreatorDoc | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCreatorStatus = useCallback(async () => {
    if (!user?.uid) {
      setCreatorDoc(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const docRef = doc(db, 'creators', user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setCreatorDoc(docSnap.data() as CreatorDoc);
      } else {
        setCreatorDoc(null);
      }
    } catch (err) {
      console.error('Error loading creator status:', err);
      setCreatorDoc(null);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadCreatorStatus();
  }, [loadCreatorStatus]);

  const isApprovedCreator = creatorDoc?.status === 'approved';
  const isPendingCreator = creatorDoc?.status === 'pending';
  const hasCreatorDoc = creatorDoc !== null;

  return {
    creatorDoc,
    loading,
    isApprovedCreator,
    isPendingCreator,
    hasCreatorDoc,
    reload: loadCreatorStatus,
  };
};
