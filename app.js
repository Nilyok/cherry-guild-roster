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
  /* =========================
     🔥 Firebase init
     ========================= */
  const app = initializeApp({
    apiKey: "AIzaSyBfk-iFkj26iX1-fNUD0FFJsStqmnq4uz4",
    authDomain: "cherry-roster.firebaseapp.com",
    projectId: "cherry-roster"
  });

  const db = getFirestore(app);
  const weekDocRef = doc(db, "weeks", "CURRENT_WEEK");

  /* =========================
     🧠 Game config
     ========================= */
  const TIMES = [
    "11 AM EST",
    "2 PM EST",
    "5 PM EST",
    "7 PM EST",
    "10 PM EST (TUESDAY)",
    "🟣 Available All Day"
  ];

  function isAllDayParty(party) {
    return party.time === "🟣 Available All Day";
  }

  const classRole = {
    Sylph: "Healer",
    Ironclad: "Tank",
    Celestune: "DPS",
    Bloodstorm: "DPS",
    Numina: "DPS",
    Nightwaker: "DPS"
  };

  const roleKey = { Tank: "tanks", Healer: "healers", DPS: "dps" };

  // ✅ Limits apply ONLY to normal parties (not All Day)
  const limits = {
    Tank: 2,
    Healer: 3,
    DPS: 9,
    TOTAL: 12
  };

  function totalCount(party) {
    return party.tanks.length + party.healers.length + party.dps.length;
  }

  /* =========================
     🧩 DOM
     ========================= */
  const partiesEl = document.getElementById("parties");

  const signupModal = document.getElementById("signupModal");
  const openSignupBtn = document.getElementById("openSignupBtn");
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
  const closeAdminBtn = document.getElementById("closeAdminBtn");
  const adminForm = document.getElementById("adminForm");
  const adminCodeInput = document.getElementById("adminCodeInput");
  const adminBar = document.getElementById("adminBar");
  const resetWeekBtn = document.getElementById("resetWeekBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  /* =========================
     🗃️ Firestore setup
     ========================= */
  function emptyRoster() {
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
    await setDoc(weekDocRef, emptyRoster());
  }

  let roster = null;

  onSnapshot(weekDocRef, snap => {
    roster = snap.data();
    render();
  });

  /* =========================
     ✨ Signup modal
     ========================= */
  if (openSignupBtn) openSignupBtn.onclick = () => signupModal.classList.remove("hidden");
  if (closeSignupBtn) closeSignupBtn.onclick = () => signupModal.classList.add("hidden");

  classInput.onchange = () => {
    const isDPS = classRole[classInput.value] === "DPS";
    parseBox.classList.toggle("hidden", !isDPS);
    if (!isDPS) parseInput.value = "";
  };

  signupForm.onsubmit = async e => {
    e.preventDefault();
    if (!roster) return;

    const partyIndex = Number(timeSelect.value);
    const parties = structuredClone(roster.parties);
    const party = parties[partyIndex];

    const role = classRole[classInput.value];
    if (!role) return alert("❌ Please select a class");

    const key = roleKey[role];

    // ✅ Limits only apply if NOT All Day
    if (!isAllDayParty(party)) {
      if (totalCount(party) >= limits.TOTAL) {
        alert("❌ Party is FULL (12/12)");
        return;
      }
      if (party[key].length >= limits[role]) {
        alert(`❌ ${role} slots are full`);
        return;
      }
    }

    const member = {
      id: crypto.randomUUID(),
      name: nameInput.value.trim() || "Unknown",
      type: typeInput.value || "-",
      class: classInput.value,
      role,
      parse: parseInput.value.trim() || "-",
      createdAt: Date.now()
    };

    currentUserId = member.id;
    party[key].push(member);

    await updateDoc(weekDocRef, {
      parties,
      updatedAt: serverTimestamp()
    });

    signupForm.reset();
    parseBox.classList.add("hidden");
    signupModal.classList.add("hidden");
  };

  /* =========================
     🔐 Admin
     ========================= */
  if (adminBtn) adminBtn.onclick = () => adminModal.classList.remove("hidden");
  if (closeAdminBtn) closeAdminBtn.onclick = () => adminModal.classList.add("hidden");

  adminForm.onsubmit = e => {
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
  };

  if (logoutBtn) {
    logoutBtn.onclick = () => {
      isAdmin = false;
      adminBar.classList.add("hidden");
      render();
    };
  }

  if (resetWeekBtn) {
    resetWeekBtn.onclick = async () => {
      if (isAdmin && confirm("Reset ALL parties?")) {
        await setDoc(weekDocRef, emptyRoster());
      }
    };
  }

  /* =========================
     🔄 Admin Drag & Drop
     ========================= */
  window.onDragStart = e => {
    if (!isAdmin) return;
    dragged = JSON.parse(e.currentTarget.dataset.drag);
  };

  window.onDragOver = e => {
    if (!isAdmin) return;
    e.preventDefault();
  };

  window.onDrop = async e => {
    if (!isAdmin || !dragged || !roster) return;
    e.preventDefault();

    const target = JSON.parse(e.currentTarget.dataset.drop);
    const parties = structuredClone(roster.parties);

    const fromParty = parties[dragged.timeIndex];
    const toParty = parties[target.timeIndex];

    const fromList = fromParty[roleKey[dragged.role]];
    const toList = toParty[roleKey[target.role]];

    // ✅ Limits only apply if NOT All Day
    if (!isAllDayParty(toParty)) {
      if (totalCount(toParty) >= limits.TOTAL) {
        alert("❌ Target party FULL");
        return;
      }
      if (toList.length >= limits[target.role]) {
        alert(`❌ ${target.role} slots full`);
        return;
      }
    }

    const idx = fromList.findIndex(m => m.id === dragged.memberId);
    if (idx === -1) return;

    const member = fromList.splice(idx, 1)[0];
    member.role = target.role;
    toList.push(member);

    await updateDoc(weekDocRef, { parties, updatedAt: serverTimestamp() });
    dragged = null;
  };

  /* =========================
     ❌ Admin Remove
     ========================= */
  window.removeMember = async (id, timeIndex, role) => {
    if (!isAdmin || !roster) return;

    const parties = structuredClone(roster.parties);
    parties[timeIndex][roleKey[role]] =
      parties[timeIndex][roleKey[role]].filter(m => m.id !== id);

    await updateDoc(weekDocRef, { parties, updatedAt: serverTimestamp() });
  };

  /* =========================
     🎨 Render
     ========================= */
  function roleIcon(role) {
    return role === "Tank" ? "🛡️" : role === "Healer" ? "💚" : "⚔️";
  }

  function partyBadges(party) {
    if (isAllDayParty(party)) {
      return `
        <div class="badges">
          <span class="badge">🟣 Unlimited</span>
          <span class="badge">${totalCount(party)} players</span>
        </div>
      `;
    }

    const total = totalCount(party);
    const isFull = total >= limits.TOTAL;

    return `
      <div class="badges">
        <span class="badge ${isFull ? "badge--full" : "badge--open"}">
          ${isFull ? "❌ FULL" : "✅ OPEN"}
        </span>
        <span class="badge">${total}/${limits.TOTAL} total</span>
        <span class="badge">🛡️ ${party.tanks.length}/${limits.Tank}</span>
        <span class="badge">💚 ${party.healers.length}/${limits.Healer}</span>
        <span class="badge">⚔️ ${party.dps.length}/${limits.DPS}</span>
      </div>
    `;
  }

  function render() {
    if (!roster) return;

    partiesEl.innerHTML = roster.parties.map((party, timeIndex) => `
      <section class="party">
        <h2>🕒 ${party.time}</h2>
        ${partyBadges(party)}
        ${renderRole("Tank", party.tanks, timeIndex)}
        ${renderRole("Healer", party.healers, timeIndex)}
        ${renderRole("DPS", party.dps, timeIndex)}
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
      <div class="slot slot--${role.toLowerCase()} ${m.id === currentUserId ? "slot--me" : ""}"
        ${isAdmin ? `
          draggable="true"
          ondragstart="onDragStart(event)"
          data-drag='${JSON.stringify({ timeIndex, role, memberId: m.id })}'
        ` : ""}>
        <div class="slot__left">
          <span>${roleIcon(role)} ${m.name}</span>
          <small class="slot__meta">
            ${m.type ? `${m.type}` : ""}${m.class ? ` • ${m.class}` : ""}
            ${role === "DPS" && m.parse && m.parse !== "-" ? ` • ${m.parse}` : ""}
          </small>
        </div>

        ${isAdmin ? `<button class="trash" onclick="removeMember('${m.id}', ${timeIndex}, '${role}')">❌</button>` : ""}
      </div>
    `).join("");

    const countLabel = isAllDayParty(roster.parties[timeIndex])
      ? `(${list.length})`
      : `(${list.length}/${limits[role]})`;

    return `
      <div class="section">
        <h3>${roleIcon(role)} ${role} ${countLabel}</h3>
        <div class="dropzone" ${dropAttrs}>
          ${members || `<div class="slot">— empty —</div>`}
        </div>
      </div>
    `;
  }
});
