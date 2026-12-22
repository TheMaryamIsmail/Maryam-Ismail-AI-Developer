# Maryam Ismail — 3D Interactive AI Developer Portfolio

A keynote-style, 3D interactive portfolio website built with **Three.js**, **Tailwind CSS**, and **Lucide Icons** using the **Obsidian & Electric Lime** design system.

## Color Palette
- **Matte Obsidian**: `#09090B` (Background)
- **Carbon Gray**: `#18181B` (Cards & glass surfaces)
- **Crisp White**: `#FAFAFA` (Primary typography)
- **Electric Lime**: `#A3E635` (Accents, CTAs & 3D energy nodes)
- **Muted Zinc**: `#3F3F46` (Borders & subtle UI dividers)

## Project Structure
```text
maryam_ismail_portfolio/
├── index.html                                    # Main entry point (modular)
├── css/
│   └── styles.css                                # Custom theme, transitions & glassmorphism
├── js/
│   ├── data.js                                   # GitHub profile, repos & RAG pipeline data
│   ├── scene3d.js                                # Three.js neural core & camera choreography
│   └── app.js                                    # Slide controller, filters, modals & audio FX
├── assets/
│   └── obsidian-lime-palette.png                 # Reference color palette image
├── standalone/
│   └── maryam_ismail_portfolio_standalone.html   # Single-file portable version
└── README.md
```

## How to Run Locally
Open `index.html` directly in any modern browser, or run a lightweight local server:

```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

## Controls & Shortcuts
- **Arrow Keys (`←` / `→` / `↑` / `↓`)** or **Spacebar**: Navigate slides
- **Keys `1` – `6`**: Jump directly to a chapter
- **Mouse Wheel / Trackpad / Touch Swipe**: Smooth slide-snap navigation
- **Play Button**: Auto-present mode (7 seconds per slide)
- **Deck Button**: Open slide overview grid
- **Sound Icon**: Toggle subtle synthesized Web Audio transition effects

## Deployment
This project is static HTML/CSS/JS with zero build step required. Push this folder to GitHub and enable **GitHub Pages**, or drag-and-drop it onto **Netlify** or **Vercel**.

---
Built for **Maryam Ismail** (`https://github.com/TheMaryamIsmail`)
