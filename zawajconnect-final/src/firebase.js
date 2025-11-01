import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBDyJyW7Bo76CoiSh-Lg4mS9UBH5PX_ENY",
  authDomain: "the-bb-biryani-house.firebaseapp.com",
  projectId: "the-bb-biryani-house",
  storageBucket: "the-bb-biryani-house.firebasestorage.app",
  messagingSenderId: "188179103097",
  appId: "1:188179103097:web:35e3d83b33aafea3a2c3a8"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
