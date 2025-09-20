import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
} from 'firebase/auth';
import {
  collection,
  getFirestore,
  onSnapshot,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

const firebaseConfig = {
  apiKey: 'AIzaSyCWgqGvXzXWBUWd_W-q7uEuARIBZj_JXyI',
  authDomain: 'peptide-inventory.firebaseapp.com',
  projectId: 'peptide-inventory',
  storageBucket: 'peptide-inventory.firebasestorage.app',
  messagingSenderId: '547049240971',
  appId: '1:547049240971:web:83b2e836fee57bb41f578e',
  measurementId: 'G-1W58JMJN37',
};

let firebaseApp;
let firebaseAuth;
let firestore;
let functions;

export const firebaseCollections = {
  inventory: 'inventory',
  newsletter: 'emailList',
};

export const initFirebaseClient = () => {
  if (!firebaseApp) {
    firebaseApp = initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
    functions = getFunctions(firebaseApp, 'us-central1');
  }

  return {
    app: firebaseApp,
    auth: firebaseAuth,
    db: firestore,
    functions,
  };
};

export const ensureAnonymousAuth = async (authInstance) => {
  const auth = authInstance ?? firebaseAuth ?? getAuth(firebaseApp);
  if (!auth) throw new Error('Firebase auth not initialized');

  if (!auth.currentUser) {
    try {
      await signInAnonymously(auth);
    } catch (error) {
      if (error.code !== 'auth/operation-not-allowed') {
        throw error;
      }
    }
  }

  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        if (user) resolve(user);
        else reject(new Error('Authentication failed'));
      },
      (error) => {
        unsubscribe();
        reject(error);
      },
    );
  });
};

export const subscribeToInventory = (callback, errorCallback) => {
  if (!firestore) throw new Error('Firestore not initialized');
  const colRef = collection(firestore, firebaseCollections.inventory);
  return onSnapshot(colRef, callback, errorCallback);
};

export const firebaseFunctions = () => {
  if (!functions) throw new Error('Firebase functions not initialized');

  return {
    submitSecureOrder: httpsCallable(functions, 'submitSecureOrder'),
    validatePromoCode: httpsCallable(functions, 'validatePromoCodeV2'),
    reserveOrderId: httpsCallable(functions, 'reserveOrderId'),
    subscribeEmail: httpsCallable(functions, 'subscribeEmail'),
    getCoinbaseOnrampConfig: httpsCallable(functions, 'getCoinbaseOnrampConfig'),
  };
};
