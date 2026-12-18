# Personalized Birthday Celebration Web App 🎂❤️

A full-stack Node.js + Express web application for creating, customizing, and sharing dreamy, romantic birthday surprise websites with personal photo uploads and unique shareable links.

## Features

- **Personalized Showcase (`/`)**: Complete 8-section interactive birthday celebration pre-configured for **PRIYAAA** (also works standalone via `index.html`).
- **Surprise Builder Studio (`/create`)**:
  - Upload personal photos from your device (`POST /api/upload`) with instant previews
  - Customize Polaroid & Memory Card captions, dates, and layouts
  - Add timeline memories, personal typewriter letter, gift box keepsakes, and optional custom birthday song (`.mp3` / `.wav` / `.ogg`)
  - Generate a unique shareable birthday link (`/b/<slug>`) plus a private edit link
- **Dynamic Shareable Pages (`/b/:slug`)**: Hydrates all 8 interactive sections, music, and uploaded photos from the backend API.

## Project Structure

- `server.js` — Express server, file upload endpoint (`/api/upload`), celebration API (`/api/celebrations`), and page routes (`/`, `/create`, `/b/:slug`)
- `lib/store.js` — JSON persistence (`data/celebrations.json`) and input/URL sanitization
- `create.html`, `css/create.css`, `js/create.js` — Birthday Surprise Studio builder UI
- `index.html`, `css/styles.css`, `css/animations.css` — Interactive 8-section celebration experience
- `js/config.js`, `js/audio.js`, `js/effects.js`, `js/main.js` — Configuration, Web Audio music box + SFX, canvas confetti/fireworks, and hydration logic
- `assets/favicon.svg` & `assets/images/` — Favicon and default aesthetic memory images

## Running Locally

```bash
npm install
npm start
```

Then open:
- Showcase celebration: `http://localhost:3000/`
- Create & share builder: `http://localhost:3000/create`
