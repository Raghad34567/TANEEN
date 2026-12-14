
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCsGj5S8PeMV3EgUuq9qq8DDXF9rA9rp50",
    authDomain: "taneen-platform.firebaseapp.com",
    projectId: "taneen-platform",
    storageBucket: "taneen-platform.firebasestorage.app",
    messagingSenderId: "560841830229",
    appId: "1:560841830229:web:6f104e86fb7b5a2291c9dc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize authentication
export const auth = getAuth(app);
