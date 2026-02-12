import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const dateEl = document.getElementById("date");
const totalEl = document.getElementById("total");
const centerSummary = document.getElementById("centerSummary");
const centerSelect = document.getElementById("centerSelect");
const studentTable = document.getElementById("studentTable");

// Date
dateEl.innerText = new Date().toLocaleDateString();

// Load summary
async function loadSummary() {
  const snap = await getDocs(collection(db, "students"));

  let total = 0;
  let centers = {};

  snap.forEach(doc => {
    const d = doc.data();
    total++;

    centers[d.center] = (centers[d.center] || 0) + 1;
  });

  totalEl.innerText = total;
  centerSummary.innerHTML = "";

  let i = 1;
  centerSelect.innerHTML = "";

  for (let c in centers) {
    centerSummary.innerHTML += `
      <tr>
        <td>${i++}</td>
        <td>${c}</td>
        <td>${centers[c]}</td>
      </tr>
    `;

    centerSelect.innerHTML += `<option value="${c}">${c}</option>`;
  }

  loadCenterData(centerSelect.value);
}

// Load center-wise students
async function loadCenterData(center) {
  const q = query(
    collection(db, "students"),
    where("center", "==", center)
  );

  const snap = await getDocs(q);
  studentTable.innerHTML = "";

  let i = 1;
  snap.forEach(doc => {
    const d = doc.data();

    studentTable.innerHTML += `
      <tr>
        <td>${i++}</td>
        <td>${d.roll}</td>
        <td><img src="${d.photo}"></td>
        <td><img src="${d.finger}"></td>
      </tr>
    `;
  });
}

centerSelect.addEventListener("change", e => {
  loadCenterData(e.target.value);
});

loadSummary();
