import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Firebase configuration
// TODO: Replace with your Firebase project credentials
const firebaseConfig = {
    apiKey: "AIzaSyBNvE2IOVswXw6dnyBglFnXKwDpsV8-COk",
    authDomain: "app-27394.firebaseapp.com",
    databaseURL: "https://app-27394-default-rtdb.firebaseio.com",
    projectId: "app-27394",
    storageBucket: "app-27394.firebasestorage.app",
    messagingSenderId: "795477360106",
    appId: "1:795477360106:web:bb9fe4ca8fb39fb80c8693",
    measurementId: "G-LHZSY7WLBD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const database = getDatabase(app);

export default app;