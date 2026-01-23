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

  const app = initializeApp({
    apiKey: "AIzaSyBfk-iFkj26iX1-fNUD0FFJsStqmnq4uz4",
    authDomain: "cherry-roster.firebaseapp.com",
    projectId: "cherry-roster"
  });

  const db = getFirestore(app);
  const weekDocRef = doc(db, "weeks", "CURRENT_WEEK");

  const TIMES = [
    "11 AM EST", "2 PM EST", "5 PM EST",
    "7 PM EST", "10 PM EST", "🟣 Available All Day"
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

  const partiesEl = document.getElementById("parties");
  const signupModal = document.getElementById("signupModal");
  const openSignupBtn = document.getElementById("openSignupBtn");
  const closeSignupBtn = document.getElementById("closeSignupBtn");
  const signupForm = document.getElementById("signupForm");
  const classInput = document.getElementById("class");
  const parseBox = document.getElementById("parseBox");

  openSignupBtn.onclick = () => signupModal.classList.remove("hidden");
  closeSignupBtn.onclick = () => signupModal.classList.add("hidden");

  classInput.onchange = () => {
    parseBox.classList.toggle(
      "hidden",
      classRole[classInput.value] !== "DPS"
    );
  };

  function emptyRoster() {
    return {
      createdAt: serverTimestamp(),
      parties: TIMES.map(t => ({ time: t, tanks: [], healers: [], dps: [] }))
    };
  }

  const snap = await getDoc(weekDocRef);
  if (!snap.exists()) await setDoc(weekDocRef, emptyRoster());

  let roster;
  onSnapshot(weekDocRef, s => {
    roster = s.data();
    render();
  });

  signupForm.onsubmit = async e => {
    e.preventDefault();

    const idx = Number(time.value);
    const role = classRole[classInput.value];
    const key = roleKey[role];

    const parties = structuredClone(roster.parties);
    const member = {
      id: crypto.randomUUID(),
      name: name.value,
      role,
      parse: parse.value || "-"
    };

    parties[idx][key].push(member);
    currentUserId = member.id;

    await updateDoc(weekDocRef, { parties });
    signupModal.classList.add("hidden");
    signupForm.reset();
    parseBox.classList.add("hidden");
  };

  function render() {
    partiesEl.innerHTML = roster.parties.map(p => `
      <section class="party">
        <h2>${p.time}</h2>
        ${["Tank","Healer","DPS"].map(r =>
          renderRole(r, p[roleKey[r]])
        ).join("")}
      </section>
    `).join("");
  }

  function renderRole(role, list) {
    return `
      <div class="section">
        <h3>${role}</h3>
        ${list.length
          ? list.map(m =>
            `<div class="slot">${m.name}${m.parse !== "-" ? ` (${m.parse})` : ""}</div>`
          ).join("")
          : `<div class="slot">— empty —</div>`
        }
      </div>
    `;
  }
});
