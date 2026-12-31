# Breachline V3.2 — Arena Duel

[Play in your browser](https://sahilvuppala.github.io/breachline/) · [Play the V1.1 fallback](https://sahilvuppala.github.io/breachline/v1.1.html) · [Open Online](https://sahilvuppala.github.io/breachline/#online)

Play **Team Deathmatch**, **Free for All**, **1v1**, **2v2**, **3v3** or **4v4** on five maps. **VS Bot** remains a solo duel with Easy, Medium and Hard difficulties. In team elimination and VS Bot, the first side to win five rounds takes the match. Each round lasts 75 seconds.

## V3.2 · Movement and controls

**Z** toggles prone. Crawl to reduce your profile. Tap Jump once to rise from prone, or crouch to come up low. Hold **X** to peek left or **V** to peek right. Peek works standing or crouched. Cover limits your reach. Your camera, shot origin and exposed head move together. You cannot sprint while prone or peeking. Q and F are free on a fresh profile. Existing assignments stay in place.

**Caps Lock** toggles forward auto-run independently of the Caps Lock light. Toggle again, back up, aim, use machinery, peek, jump, go prone or open a menu to cancel. Press crouch during a full run to slide. Only forward movement gets a sprint bonus. Auto-run clears on death, round changes, loss of control and disconnection.

**Settings → Controls** has separate normal and aim-down-sights (ADS) sliders for mouse, touch and controller. The ADS value applies independently after the weapon's zoom adjustment. Existing mouse and touch values initialize their ADS sliders. The controller starts at 1.00 normal and 0.85 ADS. Binding and sensitivity changes save locally. Each reset affects just the selected controls profile and leaves HUD layouts intact.

Hosts and guests can open **Settings** beside **Ready up**. Returning from settings or the HUD editor preserves your seat, team and vote. Once everyone is ready the match starts, even with Settings open. On desktop, select **Click to resume** if the browser needs another gesture for mouse capture.

Use matching V3.2 clients and server code. Prone and lean change the multiplayer state format. The browser host, match worker and Node process check protocol 32. See [V3.2 validation and performance](V3.2-validation.md).

### Controller

Use a browser that exposes a standard-mapped Gamepad. Press a button with the tab focused to connect. The following names use the Xbox layout. Supported Sony identifiers show the corresponding PlayStation labels. Controller aim uses your stick input, with no assist, target tracking or snapping.

| Action | Default |
| --- | --- |
| Move / look | Left / right stick |
| Sprint / prone | Hold left stick click / toggle right stick click |
| Jump / crouch or slide | A / B |
| Peek left / right | Hold LB / RB |
| Aim / fire | Hold LT / RT |
| Reload / next weapon | X / Y |
| Use / scores / previous weapon / inspect | D-pad up / down / left / right |
| Rifle / shotgun / sniper | Hold View and press A / X / Y |
| Auto-run | Hold View and click the left stick |
| Pause | Menu |

In menus, move through controls with the D-pad or left stick. Left and right adjust sliders and dropdowns. A selects, B goes back and the bumpers switch Settings tabs. Use the right stick to scroll, rotate an Armory weapon or move a selected HUD element. Select a player name or room code to open the character grid. Use the same grid to enter a six-digit colour. On results, select a map vote, rematch or return option.

Choose **Controls → Controller** to tune each stick's radial deadzone or select any gameplay binding. Press a button or tilt a stick, optionally while holding View. A conflict swaps the two bindings. Tap View alone to cancel. Menu navigation and the View modifier stay fixed, so a gameplay remap cannot lock you out of Settings. Disconnecting the active pad opens the pause menu. Online matches continue. Browsers may require a click, key or tap for audio, fullscreen or clipboard permission.

## V3.1 · Stability and minimap

The minimap faces north. Your lime arrow points where you face and turns grey when eliminated. Cyan dots show living teammates. A chevron means a teammate is above or below you. In Free for All and VS Bot, only your arrow appears.

The header identifies the current floor. Dashed outlines on the lower level show overhead routes. The upper plan dims the ground below. Gold stair arrows point uphill. Lift numbers show the car's landing and arrows show its direction. Gold lines mark closed doors and shutters. Look for blue pools, pale ice, orange lava and a turquoise cooling spring.

Turn **Show minimap** on or off under **Settings → HUD**. Choose **Edit HUD → Minimap** to drag it, resize it from 70% to 160% or change opacity. Save to keep the adjustment for that input mode and orientation. Visibility is shared across layouts. The map starts on and does not intercept touches during play.

Full lighting now checks depth before shading complex surfaces. Bot searches reuse memory and nearby collision candidates. The update also fixes Island impacts, Killhouse interactions and lift routing. See [V3.1 route benchmarks and regression results](V3.1-validation.md). Existing graphics defaults and match rules are unchanged.

## V3 · Five arenas

- Killhouse adds working doors, roller shutters, conveyors and steel catwalks. Press E or tap Use near machinery. Inspect now defaults to I.
- Courtyard has covered arcades, balconies and shallow pools. Wading slows movement to 75% until you step out.
- Frostline has a high bridge, a lower route and fatal drops. Ice boosts forward sprints and slides. Allow extra room to brake.
- Neon Row connects street shops and rooftops with stairs and two lifts. Call the car, board fully and use it again to ride.
- Volcanic Island adds lava channels and timber bridges. Lava deals 18 HP per second. Burning costs another 4 HP per second for up to three seconds. Enter the blue spring to cool off.
- Random Map works in solo play, room setup and voting. It skips the previous arena when known. Everyone in a room gets the same draw.

Refresh all players’ browsers and update any dedicated server before joining. See the [changelog](CHANGELOG.md).

## V2.4 fullscreen

Use Settings → General → Fullscreen in the lobby or pause menu. Switch it off or press Esc to exit. Availability depends on browser support and permissions.

## V2.3 directional sprint

Sprint boosts only the forward component of movement on keyboard and touch. See the [validation report](V2.3-validation.md) and [V2.2 checkpoint](https://github.com/sahilvuppala/breachline/commit/c2f7951).

## V2.2 combat feedback

The [V2.1 checkpoint](https://github.com/sahilvuppala/breachline/commit/9394372) is the starting point for this update. All four maps, damage values, round rules and respawn timers carry over. See the [V2.2 test report](V2.2-validation.md) for measured costs, limitations and repeatable checks.

Operators lower their weapon, buckle at the knees and fade after elimination. First-person weapons lower on defeat. Hit detection ends as soon as health reaches zero. A confirmed elimination adds a second pair of marks on each side of the reticle and a short two-note cue. Headshots keep their red hit marker. Streak and round cues follow the hit sound.

In **Settings → General**, adjust master volume, weapons, hit/streak/round cues and finisher sound independently. **Mute audio** silences all sounds. **Match finishers** disables signature visuals and sounds during play on this device. You can still explicitly preview them in the Armory. **Reduce motion** uses a stationary signature and fades the defeated operator without a fall. Low effects cuts particle count, animation frames and texture size.

## V2.1 graphics and stability

The arenas, routes, cover, player movement, weapons, bot rules and scoring carry over from [V2 at e0117cb](https://github.com/sahilvuppala/breachline/commit/e0117cb). See [measured performance and validation](V2.1-validation.md) for the test setup, map-by-map results and device limitations.

Open **Settings → Graphics** in the lobby or while paused. Changes take effect immediately and save in the current browser. **Reset defaults** restores only graphics, including High, adaptive resolution, the performance meter and uncapped rendering. The default High preset keeps the V2 desktop or touch rendering budget. Existing V2 Full, Adaptive, Performance and Lightweight choices are read on first use. Performance becomes Custom at 70%. Graphics settings are stored separately from HUD layouts, controls, crosshair, audio, skins, theme and reduced motion.

| Setting | What changes |
| --- | --- |
| Preset | Low uses 65% scale, quarter-size textures, lightweight lighting and fewer effects. Medium uses 85% and half-size textures. High and Ultra use 100% and full surface lighting. Ultra increases filtering and shadow resolution and enables MSAA. Choose Custom or edit a quality setting to tune it yourself. |
| FPS limit | 30, 60, 90, 120, 144, 165, 180, 240 or Uncapped. Limits match draws. Simulation, input and network updates continue on every browser tick. Actual FPS depends on the device, browser and display. Lobby previews remain capped at 30 FPS or 10 behind panels. |
| Render scale | 50–100% of the normal 3D drawing size in each dimension. The panel shows the current pixel dimensions. Text, touch controls and crosshair keep their own resolution. |
| Adaptive resolution | Reduces scale under sustained load and raises it after recovery. The slider sets the ceiling. The target is 60 FPS or a lower selected limit. |
| Textures | Low and Medium shrink scans, panoramas and sign artwork. High and Ultra use the source images with increasing anisotropic filtering on surfaces, up to the device limit. |
| Shadows | Off or cached sun shadows at 512, 1024, 2048 or 4096 pixels per side, subject to WebGL limits. Painted contact shading remains. |
| Lighting | Lightweight uses vertex lighting on static walls. Full adds normal maps, roughness, metal highlights and grille details. |
| Anti-aliasing | Off or hardware-supported multisampling. A live change uses a temporary buffer when the canvas sample count differs. |
| Reflections | Off, 192 × 108 or 384 × 216 for mirrored street lighting in Neon Row. Glass continues to sample the sky. |
| Effects | High adds snowfall on Frostline, light halos and more impact particles. Reduce motion in General takes priority over snow and strong motion effects. |
| FPS & frame time | Shows recent rendered FPS and mean frame interval in milliseconds. Online ping stays visible independently. |

With **General → Reduce motion**, the lobby camera stops orbiting. Camera bob, shake, sprint zoom and falling snow stop. Weapon movement and muzzle lighting are softened. Aiming, manual inspection, recoil and gameplay timing stay the same.

Map cards now use saved V3 renders. The game prepares the selected arena first. When the browser offers idle time, it can prepare remaining arenas while the lobby is open. Low textures and devices reporting 4 GB of memory or less skip this background work. Selecting an unprepared arena can briefly pause the preview. Only one sun shadow target is kept across all five maps.

## Settings and patch notes

Open **Settings** from the lobby or pause menu. Use **General** for lobby colours, motion, field of view and audio. **Graphics** controls rendering and the performance meter. **HUD** opens the layout tools, **Controls** covers input mode, both sensitivities and keybinds, and **Crosshair** shows a live preview. Existing settings stay in this browser.

Choose **Patch Notes** in the lobby for the newest changes first, or read the [changelog](CHANGELOG.md). To add a release, prepend an article in `#releases` in `index.html` and update the changelog.

## Team Deathmatch

Choose **Online → Team DM → Host match**. Select the team size in the room, pick sides, shuffle, or fill spots with Medium bots. The first team to **40 kills** wins. Friendly fire is off. Players respawn in three seconds with their last weapon and a brief shield that breaks when they shoot.

## Armory and streaks

Open **Armory** from the menu or while paused. Choose a weapon, then a finish. Drag to rotate or focus the model and use the arrow keys. **Home** resets the view. Select **Preview** to play the signature and its sound. Use **Equip** to save the highlighted finish. **Reset** equips Standard on that weapon. **Done** or **Esc** closes the panel. Tab and Enter work on the buttons. All three weapon slots retain their existing saved finish IDs.

| Finish | Surface | Signature |
| --- | --- | --- |
| Standard | Graphite digital camouflage with lime markings | Signal Loss breaks into scan lines |
| Afterburn | Heat-blued steel and copper flame cuts | Ember Bloom sends sparks upward |
| Glacier | Fractured blue and white ceramic | Icebreak scatters ice shards |
| Orchid | Violet satin with rose orbital lines | Eventide collapses into a violet point |
| Monarch | Black enamel and gold inlays | Coronation raises a gilded crown |
| Tide | Teal waves with coral stripes | Undertow curls into foam and bubbles |

All six are free and cosmetic. The shot that eliminates the last opponent in a round, or reaches the FFA or Team DM goal, triggers one brief world effect at the last victim. Timeouts have no signature. The eliminated player hears a quiet cue without an effect over their camera. Other clients can see the effect within their normal view. The host adds a single finish ID to the existing decisive shot message. V2.1 hosts can still send ordinary shots without a signature.

Your finishes are visible to other players. Press **I** to inspect your weapon or tap the eye on touch devices. Shooting, aiming, sprinting and reloading interrupt inspection. You can change the key in Controls or move the eye in the HUD editor.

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

Online ping measures round-trip time. The host sees the slowest connected guest. Rendering settings cannot remove network latency.

## Maps

The host chooses the arena before opening a room. All five maps also work in VS Bot.

| Map | Play area | Layout |
| --- | --- | --- |
| Killhouse | 28 × 22 | Freight floor, storage aisles and overhead walkways |
| Courtyard | 38 × 30 | Fountain plaza, gardens and sheltered flanks |
| Frostline | 50 × 38 | Alpine laboratories, bridge, lower trail and frozen lake |
| Neon Row | 34 × 26 | Night market, alleys, shops and connected roofs |
| Volcanic Island | 44 × 34 | Basalt ridge, two lava channels, bridges and cooling spring |

## Historical V3 playtest

All 30 map and mode combinations passed local simulation checks. Two local WebRTC clients agreed on votes and device transitions. Keyboard and emulated touch and foldable layouts passed. Physical phones and real internet conditions remain unverified.

On Intel UHD Graphics in Edge at High, the four returning arenas averaged 137.5 FPS in short 1080p bot encounters versus 135.1 for [V2.4](https://github.com/sahilvuppala/breachline/commit/20dd44b). CPU time rose from 1.19 to 1.48 ms per frame. Layouts changed encounter timing. Both builds reached about 144 FPS in a frozen 720p camera sweep. See tools/v3-browser.cjs for the repeatable test.

## Historical V2 rendering benchmark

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

## Phones, tablets and foldables

Rotate or unfold without leaving the match. The game sizes the cameras to the available screen and keeps the HUD inside safe-area insets. If the browser reports separated viewport segments with a physical gap, the game uses the largest continuous pane so the hinge cannot cover the crosshair. A continuous inner screen uses the whole viewport. During a resize, active touch gestures are released to avoid stuck movement or firing. Portrait and landscape HUD edits remain separate.


Open the game in landscape for the widest view. Portrait works too. Touch controls appear automatically on touch devices. On hybrid devices, use **Settings → Controls** to choose Touch or Mouse & keyboard. You can tune touch sensitivity there.

| Action | Touch input |
| --- | --- |
| Move and sprint | Drag the left stick. Push it forward to the edge to sprint. |
| Auto-run | Drag upward into RUN and lift. Tap STOP or move the stick again to cancel. Disable the zone under Controls → Touch. |
| Prone | Tap the lying player. Tap again to stand. |
| Peek | Tap a leaning player to peek. Tap again to centre or tap the other side to switch. |
| Look and shoot | Swipe in open space to look. Hold either bullet button to fire and drag it to adjust your aim. |
| Aim or scope | Tap the crosshair to toggle. |
| Crouch or slide | Tap the crouching player to toggle crouch. Tap it while sprinting to slide. Hold through the slide to stay low until release. |
| Jump | Tap the jumping player. |
| Weapons and reload | Tap a weapon at the bottom. Tap it again or use the reload button to reload. |
| Scoreboard | Hold the bar chart button. |
| Use | Tap Use near a door, shutter or lift. |
| Inspect | Tap the eye. |
| Pause or edit | Tap the pause icon. Online rounds continue while the menu is open. |

## Customize the HUD

Choose **Settings → HUD → Edit HUD** in the lobby or **Edit HUD** while paused. Drag a control or readout, then adjust its size and opacity. The dropdown selects covered items. The arrow button moves the toolbar. **Swap sides** mirrors the touch controls for left-handed play.

Choose **Save** to keep edits, **Cancel** to discard them, or **Reset** then **Save** to return to the default layout. Portrait, landscape, touch and desktop layouts are stored separately in this browser on this site.

## Keyboard and mouse

Open **Settings → Controls** from the lobby or press **Esc** during a match and choose **Controls**. Select a primary or alternate slot, then press a key, click a mouse button or scroll the wheel. Changes save automatically in this browser for this site. Press **Esc** to cancel a change, **Backspace** to clear an alternate, or **Reset keyboard** to restore the layout below.

| Action | Input |
| --- | --- |
| Move and look | WASD or arrow keys, mouse |
| Fire and aim | Left click, hold right click |
| Rifle, shotgun, sniper | 1, 2, 3 or mouse wheel |
| Reload | R |
| Jump | Space |
| Sprint | Hold either Shift key while moving forward |
| Auto-run | Caps Lock |
| Prone | Z |
| Peek left or right | Hold X or V |
| Crouch | Hold C |
| Slide | Press C while sprinting on the ground |
| Scoreboard | Hold Tab |
| Inspect weapon | I |
| Use door, shutter or lift | E |
| Release mouse | Esc |

Tap crouch to slide in your current direction. Hold it to stay low after sliding, or jump to leave the slide early. Esc always releases the mouse and pauses a bot match. Online rounds continue while your mouse is released.

## Run locally

Serve the repository root with a static HTTP server. With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). For remote matches, use the hosted link above.

## How it works

The game runs from `index.html` over HTTP without a build step. It loads Three.js 0.170.0 and PeerJS 1.5.4 from CDNs. Keep all root JavaScript modules including `controller.js` and `minimap.js`, plus `assets/`, alongside the page. The [asset credits and licences](ASSETS.md) list every external surface and panorama. The 19 original WebP textures and five map previews total about 3.53 MiB. No additional game libraries or paid services are required.

The renderer uses indexed geometry batches, shared sign artwork, lower-detail distant operators, packed normal and roughness textures, cached soft shadows and contact darkening. Glass samples the sky. Neon Row reflects selected illuminated details at up to 384 × 216 when street reflections are enabled. Surface relief and metal highlights use Three.js standard materials. Collision, movement, bot visibility and shots use the shared V3 layout data. Audio is synthesized with Web Audio.

PeerJS handles WebRTC connections. The host validates shots, updates health and advances rounds. The guest predicts movement locally and reconciles with host snapshots. GitHub Pages serves the static game from the root of `main`.

## Optional dedicated Node server

Run **npm ci** and **npm start** using Node 22 or 24. By default, the server listens on [localhost:8080](http://localhost:8080/). Set HOST, PORT and REGION to configure the listener and region label for your own deployment. Use HTTPS for remote play. The game and WebSocket connection share one origin. Games are held in memory and end if the process restarts.

[Deploy the Free service to Render](https://render.com/deploy?repo=https://github.com/sahilvuppala/breachline) using the included render.yaml. It requests a single Free Node instance in Singapore, with no databases or paid add-ons. Verify the workspace is Hobby and has no payment method for a hard no-spend limit. [Free service limits](https://render.com/docs/free) and [bandwidth allowances](https://render.com/docs/outbound-bandwidth) apply. The server sleeps after inactivity, so allow extra time for the first visit. This service is independent of the [GitHub Pages game](https://sahilvuppala.github.io/breachline/).
