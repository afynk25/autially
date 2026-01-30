# Firebase Setup for AutiAlly

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Name it "AutiAlly" or your preferred name
4. Enable Google Analytics (optional)

## 2. Enable Authentication

1. In Firebase Console → Authentication → Sign-in method
2. Enable **Email/Password**
3. Enable **Google** sign-in
   - Configure OAuth consent screen
   - Add your domain to authorized domains

## 3. Create Firestore Database

1. Go to Firestore Database → Create database
2. Start in **production mode**
3. Choose a region close to Malaysia (e.g., asia-southeast1)

## 4. Add Firestore Security Rules

Go to Firestore → Rules and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper: Check if user is signed in
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper: Check if user owns the document
    function isOwner(userId) {
      return request.auth.uid == userId;
    }
    
    // ============================================
    // PROFILES COLLECTION (Primary user data)
    // ============================================
    // Stores: parent info, child info, subscription, credits
    // Child profile is a FIELD inside the profile document
    // NO subscription/role restrictions for CRUD
    match /profiles/{userId} {
      allow read: if isSignedIn() && isOwner(userId);
      allow create: if isSignedIn() && isOwner(userId);
      allow update: if isSignedIn() && isOwner(userId);
      allow delete: if false; // Users cannot delete their profile
    }
    
    // ============================================
    // CREATOR APPLICATIONS
    // ============================================
    match /creator_applications/{appId} {
      // Users can read their own applications
      allow read: if isSignedIn() && resource.data.userId == request.auth.uid;
      // Users can create applications for themselves
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      // Only admins can update (approve/reject) - handled via admin SDK or cloud functions
      allow update: if false;
      allow delete: if false;
    }
    
    // ============================================
    // LOGS COLLECTION
    // ============================================
    match /logs/{logId} {
      allow read: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow update: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow delete: if isSignedIn() && resource.data.userId == request.auth.uid;
    }
    
    // ============================================
    // SCHEDULES COLLECTION
    // ============================================
    match /schedules/{scheduleId} {
      allow read: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow update: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow delete: if isSignedIn() && resource.data.userId == request.auth.uid;
    }
    
    // ============================================
    // CHAT HISTORY COLLECTION
    // ============================================
    match /chat_history/{chatId} {
      allow read: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow update: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow delete: if isSignedIn() && resource.data.userId == request.auth.uid;
    }
    
    // ============================================
    // DEFAULT: Deny all other paths
    // ============================================
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 5. Get Firebase Configuration

1. Go to Project Settings → General
2. Scroll to "Your apps" → Click Web icon (</>)
3. Register app with nickname "AutiAlly Web"
4. Copy the firebaseConfig object

## 6. Add Configuration to Environment

Create or update your environment variables with:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Or update `src/lib/firebase.ts` directly with your config (these are publishable keys).

## 7. Create Firestore Indexes (if needed)

Some queries may require composite indexes. Firebase will prompt you in the console if needed.

## Firestore Collections Structure

```
├── users/{userId}
│   ├── uid
│   ├── email
│   ├── displayName
│   ├── photoURL
│   ├── subscription: 'free' | 'basic' | 'expert'
│   ├── language: 'bm' | 'en'
│   ├── createdAt
│   └── updatedAt
│
├── child_profiles/{profileId}
│   ├── userId (parent's uid)
│   ├── name
│   ├── age
│   ├── dateOfBirth
│   ├── diagnosisDate
│   ├── notes
│   ├── sensoryPreferences[]
│   ├── triggers[]
│   ├── calmingStrategies[]
│   ├── createdAt
│   └── updatedAt
│
├── logs/{logId}
│   ├── userId
│   ├── childProfileId
│   ├── date (YYYY-MM-DD)
│   ├── mood: 1-5
│   ├── behaviors[]
│   ├── notes
│   ├── createdAt
│   └── updatedAt
│
├── credits/{userId}
│   ├── uid
│   ├── dailyCredits
│   ├── maxDailyCredits
│   ├── lastReset
│   └── totalCreditsUsed
│
├── subscriptions/{userId}
│   ├── uid
│   ├── plan: 'free' | 'basic' | 'expert'
│   ├── status: 'active' | 'cancelled' | 'past_due'
│   ├── currentPeriodStart
│   ├── currentPeriodEnd
│   ├── paymentProvider
│   ├── paymentId
│   ├── createdAt
│   └── updatedAt
│
├── schedules/{scheduleId}
│   ├── userId
│   ├── childProfileId
│   ├── date
│   ├── tasks[]
│   ├── createdAt
│   └── updatedAt
│
└── chat_history/{chatId}
    ├── userId
    ├── messages[]
    ├── createdAt
    └── updatedAt
```

## Testing

1. Register a new account with email/password
2. Try Google sign-in
3. Check Firestore to see user document created
4. Test credit usage and mood logging
