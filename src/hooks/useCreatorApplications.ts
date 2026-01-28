import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export type RoleType = 'parent' | 'teacher' | 'therapist' | 'school';
export type ContentType = 'education' | 'therapy' | 'songs' | 'routines' | 'sensory' | 'other';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface CreatorApplication {
  id?: string;
  userId: string;
  applicantName: string;
  email: string;
  roleType: RoleType;
  organizationName?: string;
  experienceDescription: string;
  contentType: ContentType[];
  sampleLinks: string[];
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt?: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
}

export const useCreatorApplications = () => {
  const { user } = useAuth();
  const [myApplication, setMyApplication] = useState<CreatorApplication | null>(null);
  const [allApplications, setAllApplications] = useState<CreatorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user's own application
  const loadMyApplication = useCallback(async () => {
    if (!user?.uid) {
      setMyApplication(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const applicationsRef = collection(db, 'creator_applications');
      const q = query(applicationsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        setMyApplication({
          id: docSnap.id,
          ...docSnap.data(),
        } as CreatorApplication);
      } else {
        setMyApplication(null);
      }
    } catch (err) {
      console.error('Error loading application:', err);
      setError('Failed to load application');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  // Load all applications (admin only)
  const loadAllApplications = useCallback(async () => {
    try {
      setLoading(true);
      const applicationsRef = collection(db, 'creator_applications');
      const q = query(applicationsRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);

      const apps: CreatorApplication[] = [];
      snapshot.forEach((docSnap) => {
        apps.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as CreatorApplication);
      });

      setAllApplications(apps);
    } catch (err) {
      console.error('Error loading applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyApplication();
  }, [loadMyApplication]);

  // Submit new application
  const submitApplication = async (
    applicationData: Omit<CreatorApplication, 'id' | 'userId' | 'status' | 'createdAt'>
  ): Promise<boolean> => {
    if (!user?.uid) return false;

    try {
      const applicationsRef = collection(db, 'creator_applications');
      
      const newApplication = {
        ...applicationData,
        userId: user.uid,
        status: 'pending' as ApplicationStatus,
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(applicationsRef, newApplication);
      
      setMyApplication({
        id: docRef.id,
        ...newApplication,
        userId: user.uid,
        status: 'pending',
      } as CreatorApplication);

      return true;
    } catch (err) {
      console.error('Error submitting application:', err);
      setError('Failed to submit application');
      return false;
    }
  };

  // Approve application (admin only)
  const approveApplication = async (applicationId: string, adminUid: string): Promise<boolean> => {
    try {
      // Update application status
      const appRef = doc(db, 'creator_applications', applicationId);
      const appSnap = await getDoc(appRef);
      
      if (!appSnap.exists()) {
        throw new Error('Application not found');
      }

      const appData = appSnap.data() as CreatorApplication;

      await updateDoc(appRef, {
        status: 'approved',
        reviewedAt: serverTimestamp(),
        reviewedBy: adminUid,
      });

      // Update user's role to 'creator'
      const profileRef = doc(db, 'profiles', appData.userId);
      await updateDoc(profileRef, {
        role: 'creator',
        updatedAt: serverTimestamp(),
      });

      // Update local state
      setAllApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: 'approved' } : app
        )
      );

      return true;
    } catch (err) {
      console.error('Error approving application:', err);
      return false;
    }
  };

  // Reject application (admin only)
  const rejectApplication = async (
    applicationId: string, 
    adminUid: string, 
    notes?: string
  ): Promise<boolean> => {
    try {
      const appRef = doc(db, 'creator_applications', applicationId);

      await updateDoc(appRef, {
        status: 'rejected',
        adminNotes: notes || '',
        reviewedAt: serverTimestamp(),
        reviewedBy: adminUid,
      });

      // Update local state
      setAllApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: 'rejected', adminNotes: notes } : app
        )
      );

      return true;
    } catch (err) {
      console.error('Error rejecting application:', err);
      return false;
    }
  };

  // Check if user has pending or approved application
  const hasApplication = myApplication !== null;
  const applicationStatus = myApplication?.status || null;
  const canApply = !hasApplication;

  return {
    myApplication,
    allApplications,
    loading,
    error,
    hasApplication,
    applicationStatus,
    canApply,
    submitApplication,
    approveApplication,
    rejectApplication,
    loadAllApplications,
    reloadMyApplication: loadMyApplication,
  };
};
