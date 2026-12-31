# Breachline changelog

## V3.2 · Movement and controls

- Added prone, left and right peek, and forward auto-run with animated poses, collision checks, touch HUD editing and saved bindings.
- Added standard gamepad navigation and gameplay, remapping with conflict swaps, deadzones and independent normal and ADS settings across all three input profiles.
- Added Settings inside the online lobby. Opening it does not change teams, seats or readiness.
- Updated prediction, lag compensation and authoritative movement together. Use protocol 32 on every client and server.
- Prepared impact and muzzle-flash materials before combat, simplified the kill feed border and fixed a collision at the edge of a floor when falling. See [V3.2 validation](V3.2-validation.md).

## V3.1 · Stability and minimap

- Added a north-up minimap built from each arena's actual floors, walls, cover, stairs and zones. It shows the player and living allies only, with floor indicators and live machinery. FFA and solo show only the local arrow.
- Added visibility in Settings → HUD and position, size and opacity in Edit HUD. Existing layouts, keybinds and graphics choices carry over.
- Reduced hidden shading in Full lighting, batched elevator details, packed vertex colours, moved snowfall to the GPU and reused collision and pathfinding data.
- Fixed missing Volcanic Island impact colours and weapon light, ambiguous Use targets in Killhouse and Neon Row bots walking into an empty shaft. Guests send Use immediately. A broken device row no longer partially updates a snapshot.
- Added route comparisons, local multiplayer checks and HUD regression tests. See [V3.1 validation](V3.1-validation.md).

## V3 · Five arenas

- Killhouse adds working doors, roller shutters, conveyors and steel catwalks. Press E or tap Use near machinery. Inspect now defaults to I.
- Courtyard has covered arcades, balconies and shallow pools. Wading slows movement to 75% until you step out.
- Frostline has a high bridge, a lower route and fatal drops. Ice boosts forward sprints and slides. Allow extra room to brake.
- Neon Row connects street shops and rooftops with stairs and two lifts. Call the car, board fully and use it again to ride.
- Volcanic Island adds lava channels and timber bridges. Lava deals 18 HP per second. Burning costs another 4 HP per second for up to three seconds. Enter the blue spring to cool off.
- Random Map works in solo play, room setup and voting. It skips the previous arena when known. Everyone in a room gets the same draw.
- Updated bot navigation, collision and multiplayer snapshots for elevation, moving machinery and environmental damage. Refresh all clients before joining a V3 room.

## V2.4 · Fullscreen

- Added an optional Fullscreen On/Off switch under Settings → General in the lobby and pause menu. It follows browser exits, including Esc, and explains when fullscreen is unavailable.
- Reuse the existing viewport and HUD layout updates on fullscreen changes. V2.3 sprint behavior is unchanged.

## V2.3 · Directional sprint

- Fixed keyboard, touch and online sprinting. Backpedaling and strafing stay at walking speed. Forward diagonals boost only the forward component and stay below straight sprint speed.
- Grounded forward sprints still lead into slides. Bot dodges retain their original speed.

## V2.2 · Combat feedback and signature finishes

- Added non-graphic operator defeat poses, a first-person weapon drop and clean rig resets.
- Refinished all six saved skins across three weapons. Each has one free signature with a matching sound, shown on decisive eliminations.
- Separated Armory preview from equipping, added keyboard rotation and kept drag controls for touch and mouse.
- Updated synthesized weapon, hit, elimination, streak and round cues. Added independent volume controls, a match finisher toggle, reduced motion and lower-cost effects.
- Kept V2.1 maps, modes, timers, damage rules, rendering controls and input layouts. See [V2.2 validation](V2.2-validation.md).

## V2.1 · Graphics and stability

- Added a Graphics tab with saved presets, individual quality options, render scale, adaptive resolution, a frame limiter and an optional FPS and frame-time meter.
- Reused one shadow target, combined Frostline dish geometry, reduced sky triangles and reused unchanged HUD artwork. Saved previews replace four blocking startup renders.
- Added safe display-segment sizing, released interrupted gestures on resize and restored cached shadows after WebGL recovery.
- Bounded effect and input queues, ignored stale snapshots, corrected disconnect handling on the results screen and kept the HUD hidden if an online match ends in the editor.
- Preserved the four V2 layouts and gameplay rules. See [validation](V2.1-validation.md) for performance and limitations.

## V2 · Arena visuals — 2026-12-29

- **Arenas.** Killhouse has open steel trusses and ribbed containers. Courtyard has dressed stone arches and cobbled lanes. Frostline has glazed research buildings and tracked snow. Neon Row has lit kitchens and wet asphalt. The original routes, cover and spawn points are unchanged.
- **Equipment.** Look for contoured armour, gloves that wrap around the weapon, new sight housings, moving magazines and a softer muzzle flash. Team colours, finishes and weapon timing carry over.
- **Interface.** The V2 lobby, scoreboard and results include map previews and clearer team markings. The HUD highlights critical health, low ammunition and the final ten seconds of timed rounds.
- **Graphics.** Full resolution shows surface relief and wet street reflections. Performance uses cheaper shading. Adaptive scales down effects when resolution falls. Settings → General → Lightweight shading reduces lighting cost without changing resolution.
- **Motion.** Reduce motion stops the lobby orbit, camera bob, shake and snowfall. Your saved HUD layouts, bindings, crosshair and finishes carry over.

## V1.1 · Settings and Patch Notes — 2026-12-28

- **Settings.** Find General, HUD, Controls and Crosshair in one place. Your saved layouts, bindings and preferences carry over.
- **Navigation.** Open Patch Notes from the lobby. Switch tabs or choose Done during key assignment without binding that click.

## Team Deathmatch and Armory — 2026-12-25

- **Team Deathmatch.** Race to 40 kills with three-second respawns. Keep a streak going for callouts and vote on the next map after an online match.
- **Armory.** Pick weapon finishes, inspect your gun and fine-tune your crosshair with a live preview.
- **Hosting.** Run a dedicated room on your device or play on a standalone server.

## Free for All and performance — 2026-12-25

- **Free for All.** Up to eight players compete for 20 kills. Hold Tab or the chart button to check kills, deaths and assists (KDA).
- **Preferences.** Choose a custom lobby colour and track FPS and online ping. Adaptive resolution adjusts to frame rate. Performance mode reduces 3D resolution while keeping the HUD sharp.
- **Online.** Smaller, batched input updates reduce network traffic.

## New arenas and team play — 2026-12-24

- **Maps.** Flank through Frostline’s alpine station or fight around the ramen stall in Neon Row’s rooftop market.
- **Teams.** Play online up to 4v4. Use Medium bots to balance uneven sides or fill empty slots.
- **Phones and tablets.** Play with touch controls. Move, resize and adjust the opacity of HUD items in portrait or landscape.
- **Movement.** Sprint replaces dash. Crouch while sprinting to slide. Assign primary and alternate controls for your actions. Binding a left click won’t activate the button underneath.

## Original release — 2026-12-23

- Challenge a bot or invite a friend to an online 1v1 on Killhouse or Courtyard. Win five rounds to take the match.
