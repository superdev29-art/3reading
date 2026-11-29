import { initializeApp } from 'firebase/app';
import { collection, getFirestore } from 'firebase/firestore';
// Firebase 웹 설정은 브라우저에 공개되는 값입니다. 접근 제어는 Firestore 규칙으로 하세요.
const firebaseConfig = {
  apiKey: 'AIzaSyBx6pF7MmF-shm6wmjk3_H1bwdHA5x4jUo', authDomain: 'reading-8c6af.firebaseapp.com',
  projectId: 'reading-8c6af', storageBucket: 'reading-8c6af.firebasestorage.app',
  messagingSenderId: '1055319946088', appId: '1:1055319946088:web:da07ee913386974a005cdd', measurementId: 'G-KKR7JREXNY',
};
let db;
try { db = getFirestore(initializeApp(firebaseConfig)); } catch (error) { console.error('Firebase 초기화 실패', error); }
export { collection, db };
