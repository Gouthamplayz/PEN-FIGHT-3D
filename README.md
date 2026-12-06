# Pen Fight 3D

A neon-lit 3D pen-fighting game that runs in the browser. Built with Three.js (bundled, no build step).

## How to play
- Drag back on the desk and release to flick your pen. The dotted arc shows where it will land.
- **Land your pen across the rival's pen** to score, or knock it off the desk.
- First to 5 points wins. Pick Easy, Medium or Hard before you start.

## Run locally
Browsers block ES modules from `file://`, so use a tiny server:

    python3 -m http.server 8000
    # open http://localhost:8000

## Put it on GitHub Pages
1. Create a repo and push these files.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Share the link with your friends.

## Credits
Three.js (MIT) is included under `libs/three`.

## Online multiplayer
GitHub Pages only serves files, so online play is peer-to-peer (WebRTC via PeerJS's free public broker).
1. Player 1: pick a pen, click **CREATE ROOM**, and send the 5-letter code.
2. Player 2: pick a pen, type the code, click **JOIN**.
Works on phones and PCs. On strict school/office networks a direct connection may be blocked (no TURN relay is included).

## Pens
25 pens with Weight, Length, Power and Control stats: heavy pens (Parker, Flair Fighter) shove opponents harder, long pens cross more easily, high Power flies farther, high Control spins less. Edit `js/pens.js` to tweak.
