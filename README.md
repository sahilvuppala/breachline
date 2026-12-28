# Breachline V2 — Arena Duel

[Play in your browser](https://sahilvuppala.github.io/breachline/) · [Play the V1.1 fallback](https://sahilvuppala.github.io/breachline/v1.1.html) · [Open Online](https://sahilvuppala.github.io/breachline/#online)

Play **Team Deathmatch**, **Free for All**, **1v1**, **2v2**, **3v3** or **4v4** on four maps. **VS Bot** remains a solo duel with Easy, Medium and Hard difficulties. In team elimination and VS Bot, the first side to win five rounds takes the match. Each round lasts 75 seconds.

## What's new in V2

The new lighting, surfaces and scenery use the same cover, spawns, collision boxes and shot tests as V1.1. Operator armour, stride, grip and reload animations have changed. Impact fragments now share a rendering batch. The lobby shows the selected map, scoreboards highlight your row, and the HUD calls out a low magazine, critical health and the last ten seconds of timed rounds.

**Settings → General → Reduce motion** defaults to the device preference until you save a visual preference. It stops the lobby orbit, camera bob, shake, movement zoom and snowfall. It also softens weapon movement and muzzle lighting. Aiming, recoil, manual inspection and gameplay timing are unchanged. Performance mode and Adaptive below 81% also skip snowfall.

The [stable branch](https://github.com/sahilvuppala/breachline/tree/stable-v1.1) preserves the complete V1.1 release at `b27cfd5`. GitHub Pages also serves the original HTML as `v1.1.html`. Both versions share the same browser storage and unchanged multiplayer modules. Changing graphics or accent in the older version can reset V2's motion preference to the device default.

## Settings and patch notes

Open **Settings** from the lobby or pause menu. Use **General** for lobby colours, resolution, field of view and audio. **HUD** opens the layout tools, **Controls** covers input mode, both sensitivities and keybinds, and **Crosshair** shows a live preview. Existing settings stay in this browser.

Choose **Patch Notes** in the lobby for the newest changes first, or read the [changelog](CHANGELOG.md). To add a release, prepend an article in `#releases` in `index.html` and update the changelog.

## Team Deathmatch

Choose **Online → Team DM → Host match**. Select the team size in the room, pick sides, shuffle, or fill spots with Medium bots. The first team to **40 kills** wins. Friendly fire is off. Players respawn in three seconds with their last weapon and a brief shield that breaks when they shoot.

## Armory and streaks

Open **Armory** from the menu or while paused. Select a rifle, shotgun or sniper and choose a finish. Drag the 3D model to rotate it. Your finishes are visible to other players. Press **F** to inspect your weapon or tap the eye on touch devices. Shooting, aiming, sprinting and reloading interrupt inspection. You can change the key in Controls or move the eye in the HUD editor.

**Armory → Crosshair** opens the same preview as **Settings → Crosshair**. Choose a cross, dot, ring or T, then adjust colour, size, thickness, opacity, gap, centre dot, outline and movement spread. Settings save in this browser. Aiming keeps a centre point.

Get two or more kills without dying for streak callouts and audio cues. Five kills and subsequent multiples of five also show up for other players. Dying resets your streak.

## Map voting

After each online match, click a map on the results screen. Everyone sees the tally and can change their vote until the host continues. The host can continue after ten seconds or once everyone votes. A tie is decided randomly among the leading maps. No votes keeps the current map.

## Free for All

Choose **Online → Free for all**, select a map, then select **Host match**. Pick a limit of 2–8 players and share the invite. Use **Humans only** to play with friends or **Fill all slots** to add Medium bots. You can also play against a room of bots.

Everyone competes individually. The first player to reach **20 kills** wins. You respawn after three seconds with a fresh loadout and your selected weapon. A blue shield protects respawning players for 1.6 seconds. Shooting ends protection immediately. If a guest leaves, a Medium bot takes over their place and score.

## Scoreboard and kill feed

Hold **Tab** or the **bar chart** touch button for kills, deaths and assists. Each player who damaged a victim during their current life gets one assist, except the killer. The scoreboard resets between matches. Rebind it under **Controls → Scoreboard**, or move the touch button in the HUD editor. The kill feed shows the killer, weapon and victim. **HS** marks a headshot.

## Colour and performance

In **Settings → General**, pick a lobby accent or use **+** for a custom colour. Dark choices lighten for readability. Each browser remembers its own preferences. Friendly and enemy character colours stay consistent.

The HUD shows FPS and, when online, round-trip ping. The host shows the slowest connected guest. **Adaptive** adjusts 3D resolution when frame rates change. **Performance** lowers it to 70% in each dimension. **Full resolution** uses the normal device and pixel limits. These settings leave HUD text sharp. Network latency still depends on the host and each player's connection.

## Maps

The host chooses the arena before opening a room. All four maps also work in VS Bot.

| Map | Play area | Layout |
| --- | --- | --- |
| Killhouse | 26 × 30 | Training warehouse with steel gantries, amber service lines and skylights |
| Courtyard | 34 × 46 | Hilltop stone arches, cypress trees and sunlit open lanes |
| Frostline | 48 × 62 | Snowy alpine satellite station with radar domes, icy skybridges and long flanks |
| Neon Row | 32 × 38 | Neon rooftop market with lanterns, backlit kitchens and a central ramen stall |

## V2 rendering benchmark

Headless Edge 159.0.4402.78 with SwiftShader, 800 × 450, device scale 1, identical Three.js 0.170.0 and default desktop anti-aliasing. Both builds rendered the same VS Bot spawn view with the rifle, HUD and bot present. After 12 warm-up frames, each run measured 72 animation frames with yaw following 0.35 × sin(frame × π / 12). Simulation was frozen to keep positioning and resolution identical at 100%. Draw counts include both world and weapon passes.

| Map | V1.1 FPS | V2 FPS | Draw calls V1.1 → V2 | Triangles V1.1 → V2 |
| --- | ---: | ---: | ---: | ---: |
| Killhouse | 9.0 | 16.8 | 31 → 34 | 5,024 → 6,958 |
| Courtyard | 10.5 | 19.7 | 22 → 25 | 5,048 → 9,802 |
| Frostline | 10.6 | 16.7 | 32 → 36 | 19,380 → 18,556 |
| Neon Row | 12.3 | 17.1 | 29 → 32 | 18,336 → 15,922 |

The software renderer measures a controlled rendering workload. Live combat, hardware GPUs and phones can give different results. V2 trades a few more draws for cheaper surface lighting. Static decorations use a single mesh per map, solid light textures use small canvases, and the impact batch caps debris at 128 pieces. All new models, textures and icons are procedural or drawn in the game. No new asset downloads or runtime dependencies are required.

## Hosting choices

- **Host match** lets you play with friends on the same device you host from. Guests join with the link or code.
- On GitHub Pages, use the server icon beside **Host match** and select **Host and play** to run the simulation in a separate worker on your own device. Keep your game open. Closing the host tab closes the room. This option needs no extra computer or hosting account.
- **Server only** runs an independent room on a device of your choice. The first person to join manages the room. Management passes to another player if they leave. This mode is optional.
- On a standalone Node deployment all players, including the room creator, connect as clients. Open the same deployment URL for everyone in a room. A room code from one service does not work on a different service.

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
| Inspect | Tap the eye. |
| Pause or edit | Tap the pause icon. Online rounds continue while the menu is open. |

## Customize the HUD

Choose **Settings → HUD → Edit HUD** in the lobby or **Edit HUD** while paused. Drag a control or readout, then adjust its size and opacity. The dropdown selects covered items. The arrow button moves the toolbar. **Swap sides** mirrors the touch controls for left-handed play.

Choose **Save** to keep edits, **Cancel** to discard them, or **Reset** then **Save** to return to the default layout. Portrait, landscape, touch and desktop layouts are stored separately in this browser on this site.

## Keyboard and mouse

Open **Settings → Controls** from the lobby or press **Esc** during a match and choose **Controls**. Select a primary or alternate slot, then press a key, click a mouse button or scroll the wheel. Changes save automatically in this browser for this site. Press **Esc** to cancel a change, **Backspace** to clear an alternate, or **Reset defaults** to restore the layout below.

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
| Inspect weapon | F |
| Release mouse | Esc |

Tap crouch to slide in your current direction. Hold it to stay low after sliding, or jump to leave the slide early. Esc always releases the mouse and pauses a bot match. Online rounds continue while your mouse is released.

## Run locally

Serve the repository root with a static HTTP server. With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). For remote matches, use the hosted link above.

## How it works

The game runs from `index.html` without a build step. It loads Three.js 0.170.0 and PeerJS 1.5.4 from CDNs, so internet access is required. Canvas textures, geometry and Web Audio effects are generated at runtime. The maps use the same boxes for rendering, collision, hitscan shots and bot visibility.

PeerJS handles WebRTC connections. The host validates shots, updates health and advances rounds. The guest predicts movement locally and reconciles with host snapshots. GitHub Pages serves the static game from the root of `main`.

## Optional dedicated Node server

Run **npm ci** and **npm start** using Node 22 or 24. By default, the server listens on [localhost:8080](http://localhost:8080/). Set HOST, PORT and REGION to configure the listener and region label for your own deployment. Use HTTPS for remote play. The game and WebSocket connection share one origin. Games are held in memory and end if the process restarts.

[Deploy the Free service to Render](https://render.com/deploy?repo=https://github.com/sahilvuppala/breachline) using the included render.yaml. It requests a single Free Node instance in Singapore, with no databases or paid add-ons. Verify the workspace is Hobby and has no payment method for a hard no-spend limit. [Free service limits](https://render.com/docs/free) and [bandwidth allowances](https://render.com/docs/outbound-bandwidth) apply. The server sleeps after inactivity, so allow extra time for the first visit. This service is independent of the [GitHub Pages game](https://sahilvuppala.github.io/breachline/).
