// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDpllzOd0tdqrQKEiVmNg7bCQb8nlZ2gJA",
    authDomain: "elemen-roport.firebaseapp.com",
    projectId: "elemen-roport",
    storageBucket: "elemen-roport.firebasestorage.app",
    messagingSenderId: "984051779422",
    appId: "1:984051779422:web:ba00c267ddde08a541f1cf",
    measurementId: "G-KLFNY3PK2X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
