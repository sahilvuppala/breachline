# Breachline — Arena Duel

[Play in your browser](https://sahilvuppala.github.io/breachline/) · [Open the 1v1 lobby](https://sahilvuppala.github.io/breachline/#online)

Challenge a friend or practice against a bot on **Killhouse** or **Courtyard**. The first player to win five rounds takes the match. Each round lasts 75 seconds. If time runs out, the player with more HP wins. A tie gives neither player a point.

## Play a friend

1. Choose **Online**, pick a map and click **Host match**.
2. Use **Copy invite link** and send the link to your opponent. Keep the host tab open.
3. Your friend opens the link and clicks **Join**. You can also share the five-character room code.
4. Both players click **Ready up**. Use the countdown to choose a weapon.

Use a desktop browser with WebGL 2, a mouse and a keyboard. Some networks block peer-to-peer connections. If a room is unreachable, check that the host tab is still open and try a fresh invite.

## Controls

Open **Controls** from the main menu or press **Esc** during a match and choose **Controls**. Select a primary or alternate slot, then press a key, click a mouse button or scroll the wheel. Changes save automatically in this browser for this site. Press **Esc** to cancel a change, **Backspace** to clear an alternate, or **Reset defaults** to restore the layout below.

| Action | Input |
| --- | --- |
| Move and look | WASD or arrow keys, mouse |
| Fire and aim | Left click, hold right click |
| Rifle, shotgun, sniper | 1, 2, 3 or mouse wheel |
| Reload | R |
| Jump | Space |
| Sprint | Hold either Shift key while moving |
| Crouch | Hold C |
| Slide | Press C while sprinting on the ground |
| Release mouse | Esc |

Tap crouch to slide in your current direction. Hold it to stay low after sliding, or jump to leave the slide early. Esc always releases the mouse and pauses a bot match. Online rounds continue while your mouse is released.

## Run locally

Serve the repository root with a static HTTP server. With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). For remote matches, use the hosted link above.

## How it works

The game runs from `index.html` without a build step. It loads Three.js 0.170.0 and PeerJS 1.5.4 from CDNs, so internet access is required. Canvas textures, geometry and Web Audio effects are generated at runtime. The maps use the same boxes for rendering, collision, hitscan shots and bot visibility.

PeerJS handles WebRTC connections. The host validates shots, updates health and advances rounds. The guest predicts movement locally and reconciles with host snapshots. GitHub Pages serves the static game from the root of `main`.
