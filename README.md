# Skyfold

An isometric puzzle game with an online race mode.

## Run in VS Code
1. Install Node.js (https://nodejs.org), then restart VS Code.
2. File > Open Folder > choose this `skyfold` folder.
3. Terminal > New Terminal, then run `npm install` (first time only).
4. Press F5 (or run `npm start`) and open http://localhost:3000

The game needs internet to load the Three.js graphics library.

## Play
- Click or tap a tile to walk, and a coloured bridge to turn it.
- Same colours turn together. Light every lantern, then reach the red tile.
- Keys 1-5 jump between levels.

## Files
- `public/index.html` - the game (levels are in `LEVELS`)
- `server.js` - web server and race scoreboard
