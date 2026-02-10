# Cyberpunk GM Toolkit

A browser-based game master toolkit for **Cyberpunk RED**. Three tools in one app:

- **Combat Calculator** — hit probability and expected damage per action across all range bands, for any weapon vs. any target
- **Encounter Manager** — initiative tracker with HP/SP bars, conditions, shield tracking, SW thresholds, death saves, and complication rollers
- **NPC Database** — 146 pre-loaded NPCs from the Corebook, Hardened DLCs, and community sources, with search/filter, CN-based encounter balancing, and random encounter tables

Works offline as a PWA. All data stays in your browser (IndexedDB).

## Use It Now

**No installation needed.** Visit the hosted version and start using it:

> **https://amilcamilo.github.io/cyberpunk-gm-toolkit/**

To install it as a standalone app on any platform:
1. Open the link above in Chrome or Edge
2. Click the install icon in the address bar
3. The app gets its own window and works offline

## Run Locally

Requires [Node.js](https://nodejs.org/) 18+.

```bash
git clone https://github.com/amilcamilo/cyberpunk-gm-toolkit.git
cd cyberpunk-gm-toolkit
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## macOS Desktop App

A lightweight `.app` launcher is included that opens the toolkit in a standalone Chrome window (no URL bar or tabs):

```bash
# First time after cloning:
chmod +x desktop/CyberpunkGMToolkit.app/Contents/MacOS/launch.sh

# Build and launch:
npm run desktop
```

You can drag `desktop/CyberpunkGMToolkit.app` to your Dock for quick access. macOS may ask you to right-click > Open the first time (Gatekeeper).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve production build locally |
| `npm run desktop` | Build + launch macOS desktop app |
| `npm run deploy` | Build + deploy to GitHub Pages |

## Tech Stack

React 19, TypeScript, Vite, Tailwind CSS, Zustand, Dexie.js (IndexedDB), PWA
