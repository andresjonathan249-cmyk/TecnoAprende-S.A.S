// js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCz3QV7fh6YatnUPkhgJ2_MQFKedWrgAG8",
  authDomain: "tecnoaprende-dcc92.firebaseapp.com",
  projectId: "tecnoaprende-dcc92",
  storageBucket: "tecnoaprende-dcc92.appspot.com",
  messagingSenderId: "685155319872",
  appId: "1:685155319872:web:f7a98d44597b53152a9fa5",
  measurementId: "G-1961B2JXBT"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);