# Breachline V2 — Arena Duel

[Play in your browser](https://sahilvuppala.github.io/breachline/) · [Play the V1.1 fallback](https://sahilvuppala.github.io/breachline/v1.1.html) · [Open Online](https://sahilvuppala.github.io/breachline/#online)

Play **Team Deathmatch**, **Free for All**, **1v1**, **2v2**, **3v3** or **4v4** on four maps. **VS Bot** remains a solo duel with Easy, Medium and Hard difficulties. In team elimination and VS Bot, the first side to win five rounds takes the match. Each round lasts 75 seconds.

## What's new in V2

The four arenas have new architectural meshes, scanned materials and panoramic skies. Sunlight filters through Killhouse’s steel trusses. Courtyard has cut stone arches, climbing plants and cobbled lanes. Snow, icicles and reflective glazing frame Frostline’s research station. Neon Row’s lanterns, kitchen windows and signs reflect in the wet market street.

V2 keeps the same collision boxes, cover, spawn points, movement, shot tests and bot rules. Operators now have contoured armour, a visor, a jointed stride and distinct team markings. In first person, gloved hands follow the pump and magazine, with separate motion for inspection and reloading. The lobby previews each map. The scoreboard highlights your row, and the HUD flags critical health, low ammunition and the final ten seconds of timed rounds.

**Settings → General → Lightweight shading** reduces surface lighting independently of resolution. It keeps the scanned colours, painted contact shadows, glass and floor shadows. It skips surface normal and roughness mapping, light halos, grille details and the mirrored street pass. Performance uses this cheaper shading automatically. So does Adaptive when its scale reaches 80% or less. The new checkbox defaults to off and is saved alongside the existing preferences.

**Settings → General → Reduce motion** defaults to the device preference until you save a visual preference. It stops the lobby orbit, camera bob, shake, movement zoom and snowfall. It also softens weapon movement and muzzle lighting. Aiming, recoil, manual inspection and gameplay timing are unchanged. Performance mode and Adaptive below 81% also skip snowfall.

The [stable branch](https://github.com/sahilvuppala/breachline/tree/stable-v1.1) preserves the complete V1.1 release at `b27cfd5`. GitHub Pages also serves the original HTML as `v1.1.html`. Both versions share the same browser storage and unchanged multiplayer modules. Changing graphics or accent in the older version can reset V2’s motion and shading preferences. The initial V2 checkpoint is `eed4cde`. This graphics revision stays on V2.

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
| Killhouse | 26 × 30 | Training warehouse with steel gantries, ribbed freight containers and skylights |
| Courtyard | 34 × 46 | Dressed stone arches, cypress trees and sunlit cobbles |
| Frostline | 48 × 62 | Alpine research station with glass skybridges, tracked snow and long flanks |
| Neon Row | 32 × 38 | Night market with lanterns, lit kitchens, wet asphalt and a central ramen stall |

## V2 rendering benchmark

All three builds ran in headless Edge 159.0.4402.78 with Three.js 0.170.0 and device scale 1. The initial V2 column uses `eed4cde`. Results show mean FPS with the rifle and HUD visible in a fixed VS Bot scene. The simulation was paused for repeatability. Desktop used Full resolution with anti-aliasing. The emulated touch viewport used Performance at 812 × 375 with the game’s 70% render scale and no multisampling. These are rendering measurements on one PC. Actual fights, thermal limits and physical phones will differ.

### Intel UHD Graphics · Direct3D 11

Desktop ran at 1280 × 720. Each map used 36 warm-up frames followed by 288 timed animation frames. A 144 Hz presentation limit caps these readings. Results at that limit cannot tell us how much GPU capacity remains. Counts include the arena, reflections where enabled and weapon passes. Arrows follow V1.1 → initial V2 → revised V2.

| Map | Desktop V1.1 | Initial V2 | Revised | Touch V1.1 | Initial V2 | Revised | Desktop draws | Desktop triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Killhouse | 144.0 | 144.0 | 144.0 | 144.0 | 142.5 | 144.0 | 31 → 34 → 26 | 5,021 → 6,955 → 33,508 |
| Courtyard | 143.5 | 144.0 | 144.0 | 144.0 | 144.0 | 144.0 | 22 → 25 → 26 | 5,048 → 9,802 → 31,984 |
| Frostline | 144.0 | 144.0 | 144.0 | 144.0 | 144.0 | 144.0 | 32 → 36 → 34 | 19,380 → 18,556 → 46,536 |
| Neon Row | 144.0 | 144.0 | 144.0 | 144.0 | 144.0 | 144.0 | 29 → 32 → 34 | 18,336 → 15,922 → 33,012 |

### Full HD on Intel UHD Graphics

At 1920 × 1080, the same Full run averaged 138.3 FPS in V1.1, 143.3 FPS in initial V2 and 135.2 FPS in revised V2. The last three columns show the 95th percentile of the frame interval in milliseconds. Lower intervals are better.

| Map | V1.1 FPS | Initial V2 | Revised | V1.1 p95 | Initial V2 | Revised |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Killhouse | 121.3 | 143.0 | 122.0 | 14.0 | 7.1 | 14.0 |
| Courtyard | 144.0 | 144.0 | 130.8 | 7.1 | 7.1 | 13.9 |
| Frostline | 144.0 | 144.0 | 144.0 | 7.1 | 7.1 | 7.1 |
| Neon Row | 144.0 | 142.0 | 144.0 | 7.1 | 7.2 | 7.1 |

### SwiftShader · software rendering

Desktop ran at 800 × 450. Each map used 12 warm-up frames and 48 measured frames. The extra Lightweight column uses revised V2 with Full resolution and Lightweight shading enabled.

| Map | Desktop V1.1 | Initial V2 | Revised | Lightweight | Touch V1.1 | Initial V2 | Revised |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Killhouse | 10.4 | 20.8 | 11.2 | 19.1 | 23.3 | 41.4 | 43.5 |
| Courtyard | 12.6 | 23.0 | 12.0 | 17.7 | 25.0 | 42.2 | 40.0 |
| Frostline | 13.0 | 19.4 | 10.6 | 17.0 | 27.8 | 36.6 | 41.6 |
| Neon Row | 14.6 | 19.4 | 12.2 | 20.0 | 28.2 | 36.6 | 43.2 |

Full shading is substantially heavier on the CPU. The four-map mean went from 20.6 to 11.5 FPS. Lightweight shading recovered some of that cost at 18.5 FPS. With touch Performance selected, initial V2 averaged 39.2 FPS and revised V2 averaged 42.1 FPS. Use Performance if Full resolution is too slow.

### Matched views

The camera uses the same default field of view and standing eye height in each build. Starting positions are given as (x, z, yaw in radians). Killhouse uses (−3.30, 11.82, 0.09), Courtyard (0.48, 17.26, −0.42), Frostline (−2.05, 25.40, −0.24) and Neon Row (2.20, 15.80, 0.12). The timed pan adds 0.35 × sin(frame × π / 12) to yaw. Screenshots return to the starting angle. The HUD meter uses a rolling sample and can include time spent capturing screenshots.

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

The game runs from `index.html` over HTTP without a build step. It loads Three.js 0.170.0 and PeerJS 1.5.4 from CDNs. Keep `visuals.js`, `assets/`, `arena.js` and `match-worker.js` alongside the page. The [asset credits and licences](ASSETS.md) list every external surface and panorama. The 19 local WebP files total about 3.26 MiB. No additional game libraries or paid services are required.

The renderer uses indexed geometry batches, shared sign artwork, lower-detail distant operators, packed normal and roughness textures, cached soft shadows and contact darkening. Glass samples the sky. Neon Row reflects selected illuminated details in a 384 × 216 target when rich shading is active. Surface relief and metal highlights use Three.js standard materials. Collision, movement, bot visibility and shots still use the original layout data. Audio is synthesized with Web Audio.

PeerJS handles WebRTC connections. The host validates shots, updates health and advances rounds. The guest predicts movement locally and reconciles with host snapshots. GitHub Pages serves the static game from the root of `main`.

## Optional dedicated Node server

Run **npm ci** and **npm start** using Node 22 or 24. By default, the server listens on [localhost:8080](http://localhost:8080/). Set HOST, PORT and REGION to configure the listener and region label for your own deployment. Use HTTPS for remote play. The game and WebSocket connection share one origin. Games are held in memory and end if the process restarts.

[Deploy the Free service to Render](https://render.com/deploy?repo=https://github.com/sahilvuppala/breachline) using the included render.yaml. It requests a single Free Node instance in Singapore, with no databases or paid add-ons. Verify the workspace is Hobby and has no payment method for a hard no-spend limit. [Free service limits](https://render.com/docs/free) and [bandwidth allowances](https://render.com/docs/outbound-bandwidth) apply. The server sleeps after inactivity, so allow extra time for the first visit. This service is independent of the [GitHub Pages game](https://sahilvuppala.github.io/breachline/).
