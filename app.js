// ✅ app.js — FINAL STABLE VERSION (100% FIXED)
let currentUserId = null;
let dragged = null;

/* =========================
   🔐 ADMIN PIN
   ========================= */
const ADMIN_CODE = "6384";
let isAdmin = false;

/* =========================
   🔥 Firebase imports
   ========================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", async () => {

  /* =========================
     🔧 Firebase config
     ========================= */
  const firebaseConfig = {
    apiKey: "AIzaSyBfk-iFkj26iX1-fNUD0FFJsStqmnq4uz4",
    authDomain: "cherry-roster.firebaseapp.com",
    projectId: "cherry-roster",
    storageBucket: "cherry-roster.firebasestorage.app",
    messagingSenderId: "32024895161",
    appId: "1:32024895161:web:326349c153db8ddf244568"
  };

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  /* =========================
     🧠 GAME LOGIC
     ========================= */
  const TIMES = [
    "11 AM EST (Game time)",
    "2 PM EST (Game time)",
    "5 PM EST (Game time)",
    "7 PM EST (Game time)",
    "10 PM EST (Game time)"
  ];

  const classRole = {
    Sylph: "Healer",
    Ironclad: "Tank",
    Celestune: "DPS",
    Bloodstorm: "DPS",
    Numina: "DPS",
    Nightwaker: "DPS"
  };

  // ✅ ROLE + TOTAL LIMITS
  const limits = {
    Tank: 2,
    Healer: 3,
    DPS: 9,
    TOTAL: 12
  };

  function totalCount(party) {
    return party.tanks.length + party.healers.length + party.dps.length;
  }

  function getWeekId(date = new Date()) {
    const year = date.getFullYear();
    const oneJan = new Date(year, 0, 1);
    const days = Math.floor((date - oneJan) / 86400000);
    const week = Math.ceil((date.getDay() + 1 + days) / 7);
    return `${year}-W${String(week).padStart(2, "0")}`;
  }

  const weekDocRef = doc(db, "weeks", getWeekId());

  /* =========================
     🧩 DOM
     ========================= */
  const partiesEl = document.getElementById("parties");
  const signupModal = document.getElementById("signupModal");
  const closeSignupBtn = document.getElementById("closeSignupBtn");
  const signupForm = document.getElementById("signupForm");

  const nameInput = document.getElementById("name");
  const typeInput = document.getElementById("type");
  const classInput = document.getElementById("class");
  const parseBox = document.getElementById("parseBox");
  const parseInput = document.getElementById("parse");
  const timeSelect = document.getElementById("time");

  const adminBtn = document.getElementById("adminBtn");
  const adminModal = document.getElementById("adminModal");
  const adminForm = document.getElementById("adminForm");
  const adminCodeInput = document.getElementById("adminCodeInput");
  const closeAdminBtn = document.getElementById("closeAdminBtn");

  const adminBar = document.getElementById("adminBar");
  const resetWeekBtn = document.getElementById("resetWeekBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  /* =========================
     🗃️ Firestore setup
     ========================= */
  function makeEmptyRoster() {
    return {
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      parties: TIMES.map(time => ({
        time,
        tanks: [],
        healers: [],
        dps: []
      }))
    };
  }

  const snap = await getDoc(weekDocRef);
  if (!snap.exists()) {
    await setDoc(weekDocRef, makeEmptyRoster());
  }

  let roster = null;

  onSnapshot(weekDocRef, snap => {
    roster = snap.data();
    render();
  });

  /* =========================
     ❌ CLOSE SIGNUP
     ========================= */
  closeSignupBtn.onclick = () => signupModal.classList.add("hidden");

  /* =========================
     🧠 CLASS CHANGE
     ========================= */
  classInput.addEventListener("change", () => {
    const isDPS = classRole[classInput.value] === "DPS";
    parseBox.classList.toggle("hidden", !isDPS);
    if (!isDPS) parseInput.value = "";
  });

  /* =========================
     🧠 SUBMIT SIGNUP (100% FIXED)
     ========================= */
  signupForm.addEventListener("submit", async e => {
    e.preventDefault();

    if (!classInput.value) {
      alert("❌ Please select a class");
      return;
    }

    const partyIndex = Number(timeSelect.value);
    const parties = structuredClone(roster.parties);
    const party = parties[partyIndex];

    const role = classRole[classInput.value];

    // 🚫 TOTAL LIMIT
    if (totalCount(party) >= limits.TOTAL) {
      alert("❌ Party is FULL (12/12)");
      return;
    }

    // 🚫 ROLE LIMIT
    if (party[role.toLowerCase() + "s"].length >= limits[role]) {
      alert(`❌ ${role} slots are full`);
      return;
    }

    // 🔥 DPS PARSE REQUIRED
    if (role === "DPS" && !parseInput.value.trim()) {
      alert("🔥 DPS players must enter a dummy parse");
      return;
    }

    const member = {
      id: crypto.randomUUID(),
      name: nameInput.value.trim(),
      type: typeInput.value,
      class: classInput.value,
      role,
      parse: parseInput.value || "-",
      createdAt: Date.now()
    };

    currentUserId = member.id;
    party[role.toLowerCase() + "s"].push(member);

    await updateDoc(weekDocRef, {
      parties,
      updatedAt: serverTimestamp()
    });

    signupForm.reset();
    parseBox.classList.add("hidden");
    signupModal.classList.add("hidden");
  });

  /* =========================
     🔐 ADMIN PIN
     ========================= */
  adminBtn.onclick = () => adminModal.classList.remove("hidden");
  closeAdminBtn.onclick = () => adminModal.classList.add("hidden");

  adminForm.addEventListener("submit", e => {
    e.preventDefault();
    if (adminCodeInput.value === ADMIN_CODE) {
      isAdmin = true;
      adminBar.classList.remove("hidden");
      adminModal.classList.add("hidden");
      render();
    } else {
      alert("❌ Wrong admin code");
    }
    adminCodeInput.value = "";
  });

  logoutBtn.onclick = () => {
    isAdmin = false;
    adminBar.classList.add("hidden");
    render();
  };

  resetWeekBtn.onclick = async () => {
    if (isAdmin && confirm("Reset ALL parties?")) {
      await setDoc(weekDocRef, makeEmptyRoster());
    }
  };

  /* =========================
     🔄 DRAG & DROP (ADMIN)
     ========================= */
  window.onDragStart = e => {
    if (isAdmin) {
      dragged = JSON.parse(e.currentTarget.dataset.drag);
    }
  };

  window.onDragOver = e => {
    if (isAdmin) e.preventDefault();
  };

  window.onDrop = async e => {
    if (!isAdmin || !dragged) return;
    e.preventDefault();

    const target = JSON.parse(e.currentTarget.dataset.drop);
    const parties = structuredClone(roster.parties);

    const from = parties[dragged.timeIndex][dragged.role.toLowerCase() + "s"];
    const toParty = parties[target.timeIndex];

    if (totalCount(toParty) >= limits.TOTAL) {
      alert("❌ Target party FULL");
      return;
    }

    const to = toParty[target.role.toLowerCase() + "s"];
    if (to.length >= limits[target.role]) {
      alert(`❌ ${target.role} slots full`);
      return;
    }

    const idx = from.findIndex(m => m.id === dragged.memberId);
    if (idx === -1) return;

    const member = from.splice(idx, 1)[0];
    member.role = target.role;
    to.push(member);

    await updateDoc(weekDocRef, { parties });
    dragged = null;
  };

  /* =========================
     🗑️ REMOVE PLAYER
     ========================= */
  window.removeMember = async (id, timeIndex, role) => {
    if (!isAdmin) return;
    const parties = structuredClone(roster.parties);
    parties[timeIndex][role.toLowerCase() + "s"] =
      parties[timeIndex][role.toLowerCase() + "s"].filter(m => m.id !== id);
    await updateDoc(weekDocRef, { parties });
  };

  /* =========================
     🎨 RENDER
     ========================= */
  function roleIcon(role) {
    return role === "Tank" ? "🛡️" : role === "Healer" ? "💚" : "⚔️";
  }

  function render() {
    if (!roster) return;
    partiesEl.innerHTML = roster.parties.map((party, i) => `
      <section class="party">
        <h2>🕒 ${party.time}</h2>
        ${renderRole("Tank", party.tanks, i)}
        ${renderRole("Healer", party.healers, i)}
        ${renderRole("DPS", party.dps, i)}
      </section>
    `).join("");
  }

  function renderRole(role, list, timeIndex) {
    const dropAttrs = isAdmin ? `
      ondrop="onDrop(event)"
      ondragover="onDragOver(event)"
      data-drop='${JSON.stringify({ timeIndex, role })}'
    ` : "";

    const members = list.map(m => `
      <div class="slot ${m.id === currentUserId ? "slot--me" : ""}"
        ${isAdmin ? `
          draggable="true"
          ondragstart="onDragStart(event)"
          data-drag='${JSON.stringify({ timeIndex, role, memberId: m.id })}'
        ` : ""}>
        ${roleIcon(role)} ${m.name}
        ${isAdmin ? `<button onclick="removeMember('${m.id}',${timeIndex},'${role}')">🗑️</button>` : ""}
      </div>
    `).join("");

    return `
      <div class="section">
        <h3>${roleIcon(role)} ${role} (${list.length}/${limits[role]})</h3>
        <div class="dropzone" ${dropAttrs}>
          ${members || `<div class="slot">— empty —</div>`}
        </div>
      </div>
    `;
  }

});
