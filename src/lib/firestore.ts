import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  Timestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from './firebase';

// ============================================
// FIRESTORE COLLECTIONS STRUCTURE
// ============================================
// 
// users/{userId}
// - uid: string
// - email: string
// - displayName: string
// - photoURL: string | null
// - subscription: 'free' | 'basic' | 'expert'
// - language: 'bm' | 'en'
// - createdAt: Timestamp
// - updatedAt: Timestamp
//
// child_profiles/{profileId}
// - id: string
// - userId: string (parent's uid)
// - name: string
// - age: number
// - dateOfBirth: Timestamp | null
// - diagnosisDate: Timestamp | null
// - notes: string
// - sensoryPreferences: string[]
// - triggers: string[]
// - calmingStrategies: string[]
// - createdAt: Timestamp
// - updatedAt: Timestamp
//
// logs/{logId}
// - id: string
// - userId: string
// - childProfileId: string
// - date: string (YYYY-MM-DD)
// - mood: 1 | 2 | 3 | 4 | 5
// - behaviors: string[]
// - notes: string
// - createdAt: Timestamp
// - updatedAt: Timestamp
//
// credits/{userId}
// - uid: string
// - dailyCredits: number
// - maxDailyCredits: number
// - lastReset: Timestamp
// - totalCreditsUsed: number
//
// subscriptions/{userId}
// - uid: string
// - plan: 'free' | 'basic' | 'expert'
// - status: 'active' | 'cancelled' | 'past_due'
// - currentPeriodStart: Timestamp
// - currentPeriodEnd: Timestamp
// - paymentProvider: 'stripe' | 'billplz' | null
// - paymentId: string | null
// - createdAt: Timestamp
// - updatedAt: Timestamp
//
// schedules/{scheduleId}
// - id: string
// - userId: string
// - childProfileId: string
// - date: string (YYYY-MM-DD)
// - tasks: ScheduleTask[]
// - createdAt: Timestamp
// - updatedAt: Timestamp
//
// chat_history/{chatId}
// - id: string
// - userId: string
// - messages: ChatMessage[]
// - createdAt: Timestamp
// - updatedAt: Timestamp
// ============================================

// Type definitions
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  subscription: 'free' | 'basic' | 'expert';
  language: 'bm' | 'en';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ChildProfile {
  id: string;
  userId: string;
  name: string;
  age: number;
  dateOfBirth: Timestamp | null;
  diagnosisDate: Timestamp | null;
  notes: string;
  sensoryPreferences: string[];
  triggers: string[];
  calmingStrategies: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MoodLog {
  id: string;
  userId: string;
  childProfileId: string;
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  behaviors: string[];
  notes: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Credits {
  uid: string;
  dailyCredits: number;
  maxDailyCredits: number;
  lastReset: Timestamp;
  totalCreditsUsed: number;
}

export interface Subscription {
  uid: string;
  plan: 'free' | 'basic' | 'expert';
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodStart: Timestamp | null;
  currentPeriodEnd: Timestamp | null;
  paymentProvider: 'stripe' | 'billplz' | null;
  paymentId: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ScheduleTask {
  id: string;
  title: string;
  titleBm: string;
  time: string;
  icon: string;
  completed: boolean;
  category: 'school' | 'therapy' | 'meal' | 'bath' | 'sleep' | 'play';
}

export interface Schedule {
  id: string;
  userId: string;
  childProfileId: string;
  date: string;
  tasks: ScheduleTask[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============================================
// USER PROFILE OPERATIONS
// ============================================

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
};

export const updateUserProfile = async (userId: string, data: Partial<UserProfile>): Promise<void> => {
  const docRef = doc(db, 'users', userId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// ============================================
// CHILD PROFILE OPERATIONS
// ============================================

export const getChildProfiles = async (userId: string): Promise<ChildProfile[]> => {
  const q = query(
    collection(db, 'child_profiles'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChildProfile));
};

export const getChildProfile = async (profileId: string): Promise<ChildProfile | null> => {
  const docRef = doc(db, 'child_profiles', profileId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as ChildProfile) : null;
};

export const createChildProfile = async (userId: string, data: Omit<ChildProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const docRef = doc(collection(db, 'child_profiles'));
  await setDoc(docRef, {
    ...data,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateChildProfile = async (profileId: string, data: Partial<ChildProfile>): Promise<void> => {
  const docRef = doc(db, 'child_profiles', profileId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteChildProfile = async (profileId: string): Promise<void> => {
  await deleteDoc(doc(db, 'child_profiles', profileId));
};

// ============================================
// MOOD LOG OPERATIONS
// ============================================

export const getMoodLogs = async (userId: string, days: number = 7): Promise<MoodLog[]> => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];

  const q = query(
    collection(db, 'logs'),
    where('userId', '==', userId),
    where('date', '>=', startDateStr),
    orderBy('date', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MoodLog));
};

export const getTodayLog = async (userId: string): Promise<MoodLog | null> => {
  const today = new Date().toISOString().split('T')[0];
  const q = query(
    collection(db, 'logs'),
    where('userId', '==', userId),
    where('date', '==', today),
    limit(1)
  );
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) return null;
  const doc = querySnapshot.docs[0];
  return { id: doc.id, ...doc.data() } as MoodLog;
};

export const createOrUpdateMoodLog = async (userId: string, childProfileId: string, data: {
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  behaviors: string[];
  notes: string;
}): Promise<string> => {
  // Check if log exists for this date
  const q = query(
    collection(db, 'logs'),
    where('userId', '==', userId),
    where('date', '==', data.date),
    limit(1)
  );
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    // Update existing log
    const existingDoc = querySnapshot.docs[0];
    await updateDoc(existingDoc.ref, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return existingDoc.id;
  } else {
    // Create new log
    const docRef = doc(collection(db, 'logs'));
    await setDoc(docRef, {
      ...data,
      userId,
      childProfileId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }
};

// ============================================
// CREDITS OPERATIONS
// ============================================

export const getUserCredits = async (userId: string): Promise<Credits | null> => {
  const docRef = doc(db, 'credits', userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as Credits) : null;
};

export const useCredit = async (userId: string): Promise<boolean> => {
  const credits = await getUserCredits(userId);
  if (!credits) return false;

  // Check if we need to reset daily credits
  const lastReset = credits.lastReset?.toDate();
  const now = new Date();
  const shouldReset = !lastReset || 
    lastReset.toDateString() !== now.toDateString();

  const docRef = doc(db, 'credits', userId);

  if (shouldReset) {
    // Reset credits for new day
    await updateDoc(docRef, {
      dailyCredits: credits.maxDailyCredits - 1,
      lastReset: serverTimestamp(),
      totalCreditsUsed: credits.totalCreditsUsed + 1,
    });
    return true;
  }

  if (credits.dailyCredits > 0) {
    await updateDoc(docRef, {
      dailyCredits: credits.dailyCredits - 1,
      totalCreditsUsed: credits.totalCreditsUsed + 1,
    });
    return true;
  }

  return false;
};

// ============================================
// SUBSCRIPTION OPERATIONS
// ============================================

export const getUserSubscription = async (userId: string): Promise<Subscription | null> => {
  const docRef = doc(db, 'subscriptions', userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as Subscription) : null;
};

export const createSubscription = async (userId: string, plan: 'basic' | 'expert', paymentProvider: 'stripe' | 'billplz', paymentId: string): Promise<void> => {
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  const docRef = doc(db, 'subscriptions', userId);
  await setDoc(docRef, {
    uid: userId,
    plan,
    status: 'active',
    currentPeriodStart: serverTimestamp(),
    currentPeriodEnd: Timestamp.fromDate(periodEnd),
    paymentProvider,
    paymentId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Update user's subscription field
  await updateUserProfile(userId, { subscription: plan });

  // Update credits based on plan (unlimited for paid plans)
  const creditsRef = doc(db, 'credits', userId);
  await updateDoc(creditsRef, {
    maxDailyCredits: 999,
    dailyCredits: 999,
  });
};

// ============================================
// SCHEDULE OPERATIONS
// ============================================

export const getTodaySchedule = async (userId: string): Promise<Schedule | null> => {
  const today = new Date().toISOString().split('T')[0];
  const q = query(
    collection(db, 'schedules'),
    where('userId', '==', userId),
    where('date', '==', today),
    limit(1)
  );
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) return null;
  const doc = querySnapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Schedule;
};

export const createOrUpdateSchedule = async (userId: string, childProfileId: string, date: string, tasks: ScheduleTask[]): Promise<string> => {
  const q = query(
    collection(db, 'schedules'),
    where('userId', '==', userId),
    where('date', '==', date),
    limit(1)
  );
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const existingDoc = querySnapshot.docs[0];
    await updateDoc(existingDoc.ref, {
      tasks,
      updatedAt: serverTimestamp(),
    });
    return existingDoc.id;
  } else {
    const docRef = doc(collection(db, 'schedules'));
    await setDoc(docRef, {
      userId,
      childProfileId,
      date,
      tasks,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }
};
