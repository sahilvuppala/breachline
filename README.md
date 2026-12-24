# Breachline — Arena Duel

[Play in your browser](https://sahilvuppala.github.io/breachline/) · [Open Online](https://sahilvuppala.github.io/breachline/#online)

Play **Free for All**, **1v1**, **2v2**, **3v3** or **4v4** on four maps. **VS Bot** remains a solo duel with Easy, Medium and Hard difficulties. In team games and VS Bot, the first side to win five rounds takes the match. Each round lasts 75 seconds.

## Free for All

Choose **Online → Free for all**, select a map, then select **Host match**. Pick a limit of 2–8 players and share the invite. Use **Humans only** to play with friends or **Fill all slots** to add Medium bots. You can also play against a room of bots.

Everyone competes individually. The first player to reach **20 kills** wins. You respawn after three seconds with a fresh loadout and your selected weapon. A blue shield protects respawning players for 1.6 seconds. Shooting ends protection immediately. If a guest leaves, a Medium bot takes over their place and score.

## Scoreboard and kill feed

Hold **Tab** or the **bar chart** touch button for kills, deaths and assists. Each player who damaged a victim during their current life gets one assist, except the killer. The scoreboard resets between matches. Rebind it under **Controls → Scoreboard**, or move the touch button in the HUD editor. The kill feed shows the killer, weapon and victim. **HS** marks a headshot.

## Colour and performance

In **Settings**, pick a lobby accent or use **+** for a custom colour. Dark choices lighten for readability. Each browser remembers its own preferences. Friendly and enemy character colours stay consistent.

The HUD shows FPS and, when online, round-trip ping. The host shows the slowest connected guest. **Adaptive** adjusts 3D resolution when frame rates change. **Performance** lowers it to 70% in each dimension. **Full resolution** uses the normal device and pixel limits. These settings leave HUD text sharp. Network latency still depends on the host and each player's connection.

## Maps

The host chooses the arena before opening a room. All four maps also work in VS Bot.

| Map | Play area | Layout |
| --- | --- | --- |
| Killhouse | 26 × 30 | Close quarters in a warehouse |
| Courtyard | 34 × 46 | Stone arches and open sightlines |
| Frostline | 48 × 62 | Alpine satellite station with covered crossings and long flanks for 3v3 and 4v4 |
| Neon Row | 32 × 38 | Rooftop night market with tight corners and a central ramen stall |

## Team matches with friends

1. Choose **Online**, pick the maximum team size and map, optionally enter your name, then select **Host match**.
2. Send friends the invite link or five-character room code. They can enter a name and select **Join**. Keep the host tab open.
3. Join **Alpha** or **Bravo**. If a side is full, request a swap and have a player on that side accept. The host can also **Randomize teams**, change capacity or add bots.
4. Check the lineup, then everyone selects **Ready up**. The last player’s confirmation starts the countdown. A lineup change clears ready votes.

### Uneven teams and Medium bots

The mode sets a limit per side. Choose **3v3** or **4v4** for five friends. In larger rooms, the following settings work for any number of players up to capacity.

| Host setting | Five players in a 3v3 room | Five players in a 4v4 room |
| --- | --- | --- |
| Humans only | 3v2 or 2v3 | 3v2 or 2v3, or assign 4v1 |
| Balance sides | 3v3 with one Medium bot | 3v3 with one Medium bot for a 3–2 split |
| Fill all slots | 3v3 with one Medium bot | 4v4 with three Medium bots |

In a **2v2** room with three players, choose **Humans only** for 2v1 or **Balance sides** for 2v2. New players replace lobby bots automatically. The team counts preview the actual lineup before the match.

### Round rules

Eliminate the opposing side to win. Teammates have green markers and friendly fire is off. Eliminated players spectate a surviving teammate until the next round. At the time limit, the side with more survivors wins. Total remaining HP breaks ties. An exact tie gives neither side a point.

In team rooms a Medium bot takes over for a guest who leaves mid-match. If the host leaves, the room closes. After a match the host can return everyone to the same lobby to change sides or play again.

Phones, tablets and desktop players can share a room. Use a recent browser with WebGL 2. Keep the game in the foreground. Some networks block peer-to-peer connections. If a room is unreachable, check that the host tab is still open and try a fresh invite.

## Phone and tablet controls

Open the game in landscape for the widest view. Portrait works too. Touch controls appear automatically on touch devices. On hybrid devices, use **Settings → Controls** to choose Touch or Mouse & keyboard. You can tune touch sensitivity there.

| Action | Touch input |
| --- | --- |
| Move and sprint | Drag the left stick. Push it to the edge to sprint. |
| Look and shoot | Swipe in open space to look. Hold either bullet button to fire and drag it to adjust your aim. |
| Aim or scope | Tap the crosshair to toggle. |
| Crouch or slide | Tap the crouching player to toggle crouch. Tap it while sprinting to slide. Hold through the slide to stay low until release. |
| Jump | Tap the jumping player. |
| Weapons and reload | Tap a weapon at the bottom. Tap it again or use the reload button to reload. |
| Scoreboard | Hold the bar chart button. |
| Pause or edit | Tap the pause icon. Online rounds continue while the menu is open. |

## Customize the HUD

Choose **HUD** on the main menu or **Edit HUD** while paused. Drag a control or readout, then adjust its size and opacity. The dropdown selects covered items. The arrow button moves the toolbar. **Swap sides** mirrors the touch controls for left-handed play.

Choose **Save** to keep edits, **Cancel** to discard them, or **Reset** then **Save** to return to the default layout. Portrait, landscape, touch and desktop layouts are stored separately in this browser on this site.

## Keyboard and mouse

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
| Scoreboard | Hold Tab |
| Release mouse | Esc |

Tap crouch to slide in your current direction. Hold it to stay low after sliding, or jump to leave the slide early. Esc always releases the mouse and pauses a bot match. Online rounds continue while your mouse is released.

## Run locally

Serve the repository root with a static HTTP server. With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). For remote matches, use the hosted link above.

## How it works

The game runs from `index.html` without a build step. It loads Three.js 0.170.0 and PeerJS 1.5.4 from CDNs, so internet access is required. Canvas textures, geometry and Web Audio effects are generated at runtime. The maps use the same boxes for rendering, collision, hitscan shots and bot visibility.

PeerJS handles WebRTC connections. The host validates shots, updates health and advances rounds. The guest predicts movement locally and reconciles with host snapshots. GitHub Pages serves the static game from the root of `main`.
