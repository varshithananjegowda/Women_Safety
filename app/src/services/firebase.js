import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyB4IoxipJHwBNZHF3DtOHI42yiWrKRZPJQ",
  authDomain: "women-safety-app-c6ce8.firebaseapp.com",
  databaseURL: "https://women-safety-app-c6ce8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "women-safety-app-c6ce8",
  storageBucket: "women-safety-app-c6ce8.firebasestorage.app",
  messagingSenderId: "370681129088",
  appId: "1:370681129088:web:88e901854ba402d99e1e65"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);