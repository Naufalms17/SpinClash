# Pixel Beyblade Arena: Ultimate Evolution

A browser-based spinning-top battle game foundation built with HTML, CSS, vanilla JavaScript and Phaser 3. Designed for static GitHub Pages hosting.

## Working in this build
- Phaser 3 rendering loaded from jsDelivr CDN.
- Eight original Beyblade-style tops with differentiated attack, defense, stamina, speed and weight.
- VS AI with Easy / Normal / Hard and four AI personalities.
- Local two-player keyboard mode.
- Four arena themes.
- Fixed-step battle simulation, spin/stamina drain, momentum, collisions, knockback, guard, attack, Ultimate Burst, ring-out and spin-finish conditions.
- Collection, stat-affecting parts builder, player profile, local rank points, battle history, settings and JSON save import/export.
- Responsive layout and touch controls.

## Controls
Player 1: WASD, Space (attack), E (guard), Shift (Ultimate Burst).
Local Player 2: Arrow keys, Enter (attack), Ctrl (guard), Right Shift (special).
Mobile: on-screen D-pad and combat buttons.

## Run / deploy
Open `index.html`, or publish the repository root with GitHub Pages. Phaser 3.80.1 is loaded from jsDelivr CDN. The app uses relative project paths and has no build step or backend.

## Development status
This is a playable foundation, not yet the full feature list from the design brief. Tournament brackets, branching evolution, evolution cinematics, mastery quests, daily challenges, achievement catalog, replay playback and full audio/music are not implemented in this build. They are intentionally not presented as working features.

## GitHub Pages
In repository Settings → Pages, select GitHub Actions or deploy from the main branch root. No build command is required.
