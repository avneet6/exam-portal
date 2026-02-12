import { db } from "./firebase.js";
import {
  collection,
  onSnapshot,
  query,
  where
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const summaryTable = document.getElementById("summaryTable");
const centerSelect = document.getElementById("centerSelect");
const detailTable = document.getElementById("detailTable");

let allData = [];

/* ================= LIVE LISTENER ================= */
onSnapshot(collection(db, "verifications"), snap => {
  allData = snap.docs.map(d => d.data());
  renderSummary();
  renderCenters();
});

/* ================= SUMMARY ================= */
function renderSummary() {
  const map = {};

  allData.forEach(d => {
    if (!map[d.center]) {
      map[d.center] = { face:0, finger:0, both:0, none:0 };
    }

    if (d.faceMatched && d.fingerMatched) map[d.center].both++;
    else if (d.faceMatched) map[d.center].face++;
    else if (d.fingerMatched) map[d.center].finger++;
    else map[d.center].none++;
  });

  summaryTable.innerHTML = Object.entries(map).map(
    ([center, v], i) => `
      <tr>
        <td>${i+1}</td>
        <td>${center}</td>
        <td>${v.face}</td>
        <td>${v.finger}</td>
        <td>${v.both}</td>
        <td>${v.none}</td>
      </tr>
    `
  ).join("");
}

/* ================= CENTER SELECT ================= */
function renderCenters() {
  const centers = [...new Set(allData.map(d => d.center))];
  centerSelect.innerHTML = centers.map(c =>
    `<option value="${c}">${c}</option>`
  ).join("");
  loadCenter();
}

centerSelect.onchange = loadCenter;

/* ================= DETAILS ================= */
function loadCenter() {
  const center = centerSelect.value;
  const rows = allData.filter(d => d.center === center);

  detailTable.innerHTML = rows.map(d => `
    <tr>
      <td>${d.roll}</td>
      <td>${new Date(d.verifiedAt).toLocaleString()}</td>
      <td><img src="${d.examPic}"></td>
      <td><img src="${d.verifyPic}"></td>
      <td><img src="${d.examFinger}"></td>
      <td><img src="${d.verifyFinger}"></td>
    </tr>
  `).join("");
}

/* ================= DOWNLOAD ================= */
window.downloadCSV = () => {
  let csv = "Roll,Center,FaceMatched,FingerMatched\n";
  allData.forEach(d => {
    csv += `${d.roll},${d.center},${d.faceMatched},${d.fingerMatched}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "verification-data.csv";
  a.click();
};
