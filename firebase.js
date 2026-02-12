// firebase.js

import { initializeApp } from
"https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDb05R9BKbnHd2otzr7CAHQXY9Ygbuhp8s",
  authDomain: "apprr-c6271.firebaseapp.com",
  projectId: "apprr-c6271",
  storageBucket: "apprr-c6271.appspot.com",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
