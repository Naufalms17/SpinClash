# SpinClash

**SpinClash** is a browser-based, pixel-inspired spinning-top arena game built with HTML, CSS and vanilla JavaScript. It is designed for static hosting and requires no build tools or backend.

## Play
After GitHub Pages finishes deploying, open:
https://naufalms17.github.io/SpinClash/

## Features
- AI battles with Easy, Normal and Hard difficulty.
- Local 2-player mode on one keyboard.
- Six original spinning-top designs with different stats.
- Four arena themes.
- Stamina, spin, collisions and Ultimate Burst energy.
- Top selection, collection, records and local save data.
- Responsive desktop and mobile layout with touch controls.
- No online multiplayer, backend or global leaderboard.

## Controls
- Player 1: WASD to move, Space to attack, E to guard, Shift for Ultimate Burst.
- Local Player 2: Arrow keys to move, Enter to attack, Shift to guard.
- Mobile: use the on-screen touch controls during a battle.

## Run locally
Open `index.html` in a modern browser. Google Fonts are optional; the game uses system-font fallbacks.

## GitHub Pages
A GitHub Actions workflow is included at `.github/workflows/pages.yml`. It deploys the repository root whenever a commit is pushed to `main`. In the repository, open **Settings → Pages** and set the build source to **GitHub Actions** if it is not already selected.
