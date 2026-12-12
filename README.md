<div align="center">

# Linh Việt · Chuông Sen

**A bilingual (Vietnamese & English) 2D folklore platformer weaving together Vietnamese legends.**  
*Guide Tấm and her golden oriole Vàng Anh across three realms to restore the silent Lotus Bell.*

[![Play Live](https://img.shields.io/badge/Play%20Live-GitHub%20Pages-c83e2b?style=for-the-badge&logo=githubpages&logoColor=white)](https://marsbansiti.github.io/linh-viet-chuong-sen/)
[![License: MIT](https://img.shields.io/badge/License-MIT-d4a24c?style=for-the-badge)](LICENSE)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Dependencies-0d4d4d?style=for-the-badge)](#running-locally)
[![Languages](https://img.shields.io/badge/Languages-VI%20%7C%20EN-1b6b63?style=for-the-badge)](#features)

<br />

<img src="screenshots/bamboo-forest-start.png" alt="Linh Việt · Chuông Sen — Chapter I: Bamboo Forest" width="100%" />

</div>

---

## ✨ Overview

One night, the village's **Lotus Bell** (*Chuông Sen*) falls silent—its three chimes scatter into the **Bamboo Forest**, beneath the **Dragon Palace**, and high into the **Cloud Peaks**.

Playing as **Tấm** alongside her faithful golden oriole **Vàng Anh**, you leap across lantern-lit platforms, gather golden lotuses, soothe restless spirits with birdsong, converse with legendary heroes and immortals of Vietnamese folklore, and echo each realm's sacred bell melody to bring the chimes home.

> **Play directly in your browser:** **[https://marsbansiti.github.io/linh-viet-chuong-sen/](https://marsbansiti.github.io/linh-viet-chuong-sen/)**

---

## 📸 Screenshots

| Active Gameplay & Oriole Call | Folklore Dialogue (`Hươu Trắng`) |
| :---: | :---: |
| ![Active Gameplay](screenshots/gameplay-golden-oriole.png) | ![Dialogue with White Deer](screenshots/dialogue-white-deer.png) |
| *Double-jump across platforms, collect lotuses, and call Vàng Anh with `J`.* | *Converse with mythical guardians and unlock gifts along the path.* |

| Folklore Journal (19 Entries) | Three-Realm Journey Map |
| :---: | :---: |
| ![Folklore Journal](screenshots/folklore-journal.png) | ![Journey Map](screenshots/journey-map.png) |
| *Track every spirit, hero, and immortal you encounter in the illustrated journal.* | *Travel across Bamboo Forest, Dragon Palace, and Cloud Peaks.* |

---

## 🎮 Features

- **Three Handcrafted Realms:** Traverse **Chapter I: Bamboo Forest** (*Rừng Trúc*), **Chapter II: Dragon Palace** (*Thủy Cung*), and **Chapter III: Cloud Peaks** (*Đỉnh Mây*).
- **19 Folklore Characters & Spirits:** Meet figures from *Tấm Cám*, the **Four Immortals** (*Tứ bất tử*: Sơn Tinh, Thánh Gióng, Chử Đồng Tử, Liễu Hạnh), Lạc Long Quân, Âu Cơ, Bụt, Kim Quy, Chú Cuội, Chị Hằng, Thạch Sanh, and three mischievous spirits (*Mộc Tinh*, *Ngư Tinh*, *Hồ Tinh*).
- **Instant Bilingual Toggle (`VI` / `EN`):** Switch seamlessly between Vietnamese and English at any point without losing progress.
- **Synthesized Web Audio Soundtrack:** Real-time procedural pentatonic plucks, chime puzzles, and sound effects generated directly in the browser via the Web Audio API.
- **Multiple Input Modes:** Play with full keyboard controls, click-to-move mouse navigation, or responsive touch controls on mobile.
- **Zero Dependencies & Offline-Ready:** Pure HTML, CSS, and vanilla JavaScript with local WebP sprite sheets and bundled Open Font License typography.

---

## 🕹️ Controls

| Action | Keyboard | Mouse / Touch |
| :--- | :--- | :--- |
| **Move** | `A` / `D` or `←` / `→` | Click a platform or hold on-screen arrows |
| **Jump / Double-Jump** | `Space`, `W`, or `↑` | Click near Tấm or tap the jump button |
| **Call Vàng Anh (Oriole)** | `J` | Click the bird or tap the bird button |
| **Talk / Ring the Bell** | `E` | Click nearby character/bell or tap prompt |
| **Play Bell Notes** | `1`, `2`, `3` | Click/tap the bell buttons (`Do`, `Mi`, `Sol`) |
| **Folklore Journal** | `B` | Book icon in top-right HUD |
| **Journey Map** | `M` | Map icon in top-right HUD |
| **Switch Language (`VI` / `EN`)** | `L` | `VI / EN` button in bottom-left HUD |
| **Pause / Full Screen** | `Esc` or `P` / `F` | Top-right pause & bottom-right fullscreen icons |

> **Tip:** Collect at least **7 of 12** golden lotuses in each realm (all 12 restore full hearts), soothe spirits by calling **Vàng Anh** (`J`) nearby, and speak to the realm keeper at the far right to ring the Lotus Bell!

---

## 🗺️ Realms & Lore

| Chapter | Realm | Keeper | Chime Puzzle |
| :---: | :--- | :--- | :--- |
| **I** | **Rừng Trúc · Bamboo Forest** | Bụt | `Do – Mi – Sol` |
| **II** | **Thủy Cung · Dragon Palace** | Lạc Long Quân | `Mi – Do – Sol – Mi` |
| **III** | **Đỉnh Mây · Cloud Peaks** | Âu Cơ | `Sol – Do – Mi – Sol – Do` |

---

## 🚀 Running Locally

No package manager, bundler, or build step is required.

### Option 1: Open directly
Open [`dist/index.html`](dist/index.html) in Chrome, Edge, Firefox, or Safari.

### Option 2: Local HTTP server (recommended)
```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```
Then visit **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)**.

---

## 🧪 Running Tests

An automated Node.js test suite (`test.cjs`) simulates all three realms with both keyboard and click-to-move inputs, verifying platform traversal, character encounters, lotus collection, spirit calming, 39 checkpoint reloads, and heart depletion:

```powershell
node test.cjs
```

---

## 📁 Project Structure

```text
Linh_Viet_Source/
├── .github/workflows/
│   └── deploy.yml          # GitHub Pages deployment workflow for dist/
├── dist/                   # Playable static web bundle
│   ├── art/                # 6 WebP backgrounds & sprite sheets
│   ├── fonts/              # Bundled fonts + Open Font License notices
│   ├── index.html          # Game entry point, SVG HUD & touch controls
│   ├── game.css            # Interface styles, dialogs & responsive layout
│   ├── game.js             # Renderer, Web Audio synth, input, saves & UI
│   ├── world.js            # Physics, platforms, lotuses, checkpoints & spirits
│   └── tales.js            # Bilingual dialogue, journal bios & realm scripts
├── screenshots/            # Gameplay & UI screenshots
├── source-art/             # Original high-resolution PNG sprite sheets & art
├── test.cjs                # Automated gameplay & checkpoint verification
├── LICENSE                 # MIT License
└── README.md               # Project documentation
```

---

## 🎨 Cultural & Artistic Inspirations

The visual style draws on traditional **Đông Hồ woodblock prints**, **Đông Sơn bronze drum** motifs, and lantern-lit theatrical stages. Text pairs in `dist/tales.js` are structured as `Vietnamese|English` for easy localization and editing.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.  
Bundled fonts under `dist/fonts/` retain their respective Open Font License (OFL) notices.
