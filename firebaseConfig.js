import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDWsI6UDPnzqjMv3_fUfYq70pWr6jbflQ8",
  authDomain: "jobstm-tapas.firebaseapp.com",
  projectId: "jobstm-tapas",
  storageBucket: "jobstm-tapas.firebasestorage.app",
  messagingSenderId: "109817560420",
  appId: "1:109817560420:web:5e95343207f9aa81904e71",
  measurementId: "G-FXZBCR00Q9"
};

let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { auth };

