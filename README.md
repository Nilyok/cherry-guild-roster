# 🍒 Cherry Guild Dungeon Roster

A real-time dungeon party signup and roster management web app built for an online gaming guild.  
Players can register for weekly dungeon runs, and admins can manage parties live with drag & drop.

🔗 **Live Demo:** https://cherry-guild.vercel.app  
📦 **Tech Stack:** HTML • CSS • JavaScript • Firebase Firestore • Vercel

---

## ✨ Features

### 🎮 Player Signup
- Register **In-Game Name**, **Main/Alt**, **Class**, and **Party Time**
- Class-based role assignment:
  - 🛡️ **Tank** → Ironclad
  - 💚 **Healer** → Sylph
  - ⚔️ **DPS** → Celestune, Bloodstorm, Numina, Nightwaker
- DPS-only **Parse input**
- Highlights **your own signup** after submission

### 🧩 Party Rules
- Per party limits:
  - 🛡️ Tank: **2**
  - 💚 Healer: **3**
  - ⚔️ DPS: **up to 9**
- **Hard cap: 12 players total per party**
- Prevents overfilling automatically

### 🔄 Real-Time Sync
- Powered by **Firebase Firestore**
- Live updates across all users
- No page refresh required

### 👑 Admin Mode
- Secure **Admin PIN** access
- Drag & drop players between roles and times
- Remove players instantly
- Reset entire week with one click

### 🎨 UI & UX
- Mobile-friendly responsive layout
- Color-coded roles (Tank / Healer / DPS)
- Clean dark theme for readability
- Role icons & live role counts

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|--------|
| HTML5 | Structure |
| CSS3 | Styling & responsive layout |
| JavaScript (ES Modules) | App logic |
| Firebase Firestore | Real-time database |
| Vercel | Hosting & deployment |

---

