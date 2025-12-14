
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  update,
  remove
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCpxL4JQ7ngx0uyWdkik4Is7o5XaJEyLwE",
  authDomain: "black-diamond-c2d74.firebaseapp.com",
  databaseURL: "https://black-diamond-c2d74-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "black-diamond-c2d74",
  storageBucket: "black-diamond-c2d74.appspot.com",
  messagingSenderId: "658692434702",
  appId: "1:658692434702:web:97b8aec7c915626c7a455f"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

window.db = db;
window.ref = ref;
window.push = push;
window.onValue = onValue;
window.update = update;
window.remove = remove;

console.log("🔥 Firebase Connected");
