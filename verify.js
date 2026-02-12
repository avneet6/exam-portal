import { db } from "./firebase.js";
import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const examSelect = document.getElementById("examSelect");
const centerTable = document.getElementById("centerTable");
const detailModal = document.getElementById("detailModal");
const detailTable = document.getElementById("detailTable");
const dateSelect = document.getElementById("dateSelect");

let allData = [];

/* ================= LOAD DATA ================= */
onSnapshot(collection(db, "verifyRecords"), (snap) => {
  allData = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  const centers = [...new Set(allData.map(d => d.center))];
  examSelect.innerHTML = `<option value="">Select Center</option>`;
  centers.forEach(c => {
    examSelect.innerHTML += `<option value="${c}">${c}</option>`;
  });
});

/* ================= LOAD SUMMARY ================= */
window.loadVerify = function () {
  centerTable.innerHTML = "";

  let filtered = [...allData];

  if (dateSelect.value) {
    const d = new Date(dateSelect.value).toDateString();
    filtered = filtered.filter(r =>
      r.timestamp?.toDate().toDateString() === d
    );
  }

  const summary = {};

  filtered.forEach(r => {
    summary[r.center] ??= { face: 0, finger: 0, both: 0, none: 0 };

    if (r.faceMatched && r.fingerMatched) summary[r.center].both++;
    else if (r.faceMatched) summary[r.center].face++;
    else if (r.fingerMatched) summary[r.center].finger++;
    else summary[r.center].none++;
  });

  let i = 1;
  for (const center in summary) {
    const s = summary[center];
    centerTable.innerHTML += `
      <tr>
        <td data-label="S.N">${i++}</td>
        <td data-label="Center">
          <span class="center-link" onclick="openCenter('${center}')">${center}</span>
        </td>
        <td>${s.face}</td>
        <td>${s.finger}</td>
        <td>${s.both}</td>
        <td>${s.none}</td>
      </tr>`;
  }
};

/* ================= CENTER DETAILS ================= */
window.openCenter = function (center) {
  detailModal.style.display = "block";
  detailTable.innerHTML = "";

  allData
    .filter(r => r.center === center)
    .forEach(r => {
      detailTable.innerHTML += `
        <tr>
          <td>${r.roll}</td>
          <td>${r.timestamp?.toDate().toLocaleString()}</td>
          <td>${img(r.examPic)}</td>
          <td>${img(r.verifyPic)}</td>
          <td>${img(r.examFinger)}</td>
          <td>${img(r.verifyFinger)}</td>
          <td>
            <button onclick='printSlip(${JSON.stringify(r)})'>
              🖨 Print
            </button>
          </td>
        </tr>`;
    });
};

function img(src) {
  return src ? `<img src="${src}" class="thumb">` : `<span>No Image</span>`;
}

/* ================= PRINT SLIP ================= */
window.printSlip = function (d) {

  const win = window.open("", "_blank");

  win.document.write(`
<!DOCTYPE html>
<html>
<head>
<title>Biometric Verification</title>
<style>
body { font-family: Arial; padding: 20px; }
h2 { text-align: center; }
.section { border:1px solid #000; padding:10px; margin-bottom:12px; }
.row { display:flex; gap:10px; }
img { width:120px; height:120px; object-fit:cover; border:1px solid #000; }
label { font-weight:bold; }
</style>
</head>
<body>

<h2>Biometric Verification Report</h2>

<div class="section">
  <p><label>Examination:</label> ${d.exam || "-"}</p>
  <p><label>Center:</label> ${d.center}</p>
  <p><label>Roll No:</label> ${d.roll}</p>
  <p><label>Date & Time:</label> ${d.timestamp?.toDate().toLocaleString()}</p>
</div>

<div class="section row">
  <div>
    <label>Exam Photo</label><br>
    <img src="${d.examPic}">
  </div>
  <div>
    <label>Verification Photo</label><br>
    <img src="${d.verifyPic}">
  </div>
</div>

<div class="section row">
  <div>
    <label>Exam Finger</label><br>
    <img src="${d.examFinger}">
  </div>
  <div>
    <label>Verification Finger</label><br>
    <img src="${d.verifyFinger}">
  </div>
</div>

<div class="section">
  <p><label>Face Match:</label> ${d.faceMatched ? "Matched" : "Not Matched"}</p>
  <p><label>Finger Match:</label> ${d.fingerMatched ? "Matched" : "Not Matched"}</p>
</div>

<script>
  window.onload = () => window.print();
</script>

</body>
</html>`);

  win.document.close();
};

/* ================= DOWNLOAD ================= */
window.downloadReport = function () {
  alert("Bulk PDF/Excel coming next ✔");
};
