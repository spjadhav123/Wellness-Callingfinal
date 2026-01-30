import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA9gUy9Qamxfk_Qf_34zNl0pWe5r_OEIYk",
    authDomain: "wellness-calling.firebaseapp.com",
    projectId: "wellness-calling",
    storageBucket: "wellness-calling.firebasestorage.app",
    messagingSenderId: "1026748791809",
    appId: "1:1026748791809:web:1b23685c7df4f0018f5400",
    measurementId: "G-0N2NRVT1XL"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
