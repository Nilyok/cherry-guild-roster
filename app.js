let currentUserId = null;
let dragged = null;

const ADMIN_CODE = "6384";
let isAdmin = false;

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

  const TIMES = [
    "11 AM EST (Game time)",
    "2 PM EST (Game time)",
    "5 PM EST (Game time)",
    "7 PM EST (Game time)",
    "10 PM EST (Game time)",
    "🟣 Available All Day"
  ];

  const classRole = {
    Sylph: "Healer",
    Ironclad: "Tank",
    Celestune: "DPS",
    Bloodstorm: "DPS",
    Numina: "DPS",
    Nightwaker: "DPS"
  };

  const roleKey = { Tank: "tanks", Healer: "healers", DPS: "dps" };
  const limits = { Tank: 2, Healer: 3, DPS: 9, TOTAL: 12 };

  const weekDocRef = doc(db, "weeks", "CURRENT_WEEK");

  const partiesEl = document.getElementById("parties");
  const signupModal = document.getElementById("signupModal");
  const openSignupBtn = document.getElementById("openSignupBtn");
  const closeSignupBtn = document.getElementById("closeSignupBtn");
  const signupForm = document.getElementById("signupForm");
  const classInput = document.getElementById("class");
  const parseBox = document.getElementById("parse");
  const timeSelect = document.getElementById("time");

  if (openSignupBtn) {
    openSignupBtn.onclick = () => signupModal.classList.remove("hidden");
  }
  closeSignupBtn.onclick = () => signupModal.classList.add("hidden");

  function makeEmptyRoster() {
    return {
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      parties: TIMES.map(time => ({ time, tanks: [], healers: [], dps: [] }))
    };
  }

  const snap = await getDoc(weekDocRef);
  if (!snap.exists()) await setDoc(weekDocRef, makeEmptyRoster());

  let roster = null;

  onSnapshot(weekDocRef, snap => {
    roster = snap.data();
    render();
  });

  classInput.onchange = () => {
    const isDPS = classRole[classInput.value] === "DPS";
    document.getElementById("parseBox").classList.toggle("hidden", !isDPS);
  };

  signupForm.onsubmit = async e => {
    e.preventDefault();

    const idx = Number(timeSelect.value);
    const parties = structuredClone(roster.parties);
    const party = parties[idx];
    const role = classRole[classInput.value];
    const key = roleKey[role];

    const member = {
      id: crypto.randomUUID(),
      name: signupForm.name.value,
      type: signupForm.type.value,
      class: signupForm.class.value,
      role,
      parse: signupForm.parse.value || "-",
      createdAt: Date.now()
    };

    party[key].push(member);
    currentUserId = member.id;

    await updateDoc(weekDocRef, { parties });
    signupModal.classList.add("hidden");
    signupForm.reset();
  };

  function render() {
    if (!roster) return;
    partiesEl.innerHTML = roster.parties.map((p, i) => `
      <section class="party">
        <h2>${p.time}</h2>
        ${renderRole("Tank", p.tanks, i)}
        ${renderRole("Healer", p.healers, i)}
        ${renderRole("DPS", p.dps, i)}
      </section>
    `).join("");
  }

  function renderRole(role, list) {
    return `
      <div class="section">
        <h3>${role}</h3>
        ${list.map(m => `
          <div class="slot ${m.id === currentUserId ? "slot--me" : ""}">
            ${m.name} ${m.role === "DPS" && m.parse !== "-" ? `(${m.parse})` : ""}
          </div>
        `).join("") || `<div class="slot">— empty —</div>`}
      </div>
    `;
  }
});
