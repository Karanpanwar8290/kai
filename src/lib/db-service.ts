'use client';

import { doc, setDoc, addDoc, collection, serverTimestamp, Firestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { HealthProfile } from '@/hooks/use-health-profile';

/**
 * Saves a user's health profile to Firestore.
 */
export function saveHealthProfile(db: Firestore, userId: string, profile: Partial<HealthProfile>) {
  const docRef = doc(db, 'users', userId, 'healthProfile', 'profile');
  
  const data = {
    ...profile,
    userId,
    lastUpdated: serverTimestamp(),
  };

  setDoc(docRef, data, { merge: true })
    .catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'write',
        requestResourceData: data,
      }));
    });
}

/**
 * Saves user feedback to the global feedback collection.
 */
export function saveUserFeedback(db: Firestore, userId: string, feedback: { rating: number, comment: string }) {
  const colRef = collection(db, 'feedback');
  
  const data = {
    ...feedback,
    userId,
    timestamp: new Date().toISOString(),
  };

  addDoc(colRef, data)
    .catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: colRef.path,
        operation: 'create',
        requestResourceData: data,
      }));
    });
}
