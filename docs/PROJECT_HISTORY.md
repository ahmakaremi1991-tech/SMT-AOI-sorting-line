# Project history — SMT AOI Sorting Line

This was split out of the *SMT Equipment – Basic Knowledge* project on 2026-11-24 so that it has its own repository and link. The full history of the machine models is in that repository's `docs/PROJECT_HISTORY.md`.

## Standing rules
- Technical details come from real sources (datasheets, drawings, the owner's photos and videos), not from memory.
- The repository is public, so it contains no manufacturer, company or person names.
- Units are mm and the transport height is 950 mm. The line runs on lane 1 (z = +170), boards flow left to right, and the scale is the same as the catalogue's machine pages.
- Shared interface: White / Dark-gray theme, collapsible left panel, on-screen data toggles including Cycle time, and a persistent bottom toolbar.

## 2026-11-24 — First version
The owner provided a brief. Agreed decisions:
- **3D**, reusing the machine models. **Single lane.**
- Line: Loader → Flipper 1 → Scanner → AOI → Flipper 2 → Unloader.
- Unloader magazines: Mag 1 good, Mag 2 good (used after Mag 1 is full), Mag 3 defects (red).
- **No defect rate.** Every panel is good unless the operator presses *Mark panel for judgement* while it is in the AOI. The line then pauses and a pop-up shows the serial number: **PASS** sends the panel to Mag 1 / 2, **FAIL** to Mag 3. Each decision is logged.
- **Line setup is optional.** Off → defaults: TOP (flippers bypass), 212 mm, pitch 3, Program 1. On → the user chooses:
  - magazine width 164 / 175 / 190 / 212
  - loader / unloader pitch 3 / 4 / 5
  - inspection side TOP = bypass or BOT = flip (one setting for both flippers)
  - AOI program
  - number of panels
  - magazine capacity (maximum set by the pitch)

  Conveyor and flipper width follow the magazine, and the panel is scaled to fit. START is disabled until the setup is valid.
- The loader input fills 3 loader magazines in turn.
- Magazine mechanics:
  - Loader: unloads bottom → top. The puller rod goes under the panel and its finger flips up behind the far edge.
  - Unloader: fills top → bottom. The pusher waits behind the panel until the panel reaches the end sensor, pushes it in, then returns to its reference point.
- A full magazine stops the line, and a *Replace magazine* button continues it. Replaced magazines go to the SORTATE or Analysis area.
- Floor areas: PENTRU SORTARE, SORTATE, Analysis area.
- Controls: START / PAUSE / RESUME / STOP / RESET, speed 0.5–4×, tower light (green running, yellow paused or waiting for the operator, red stopped or magazine full), counters, magazine fill bars, event log, run summary, and **EN / RO**.

## 2026-11-24 — Own repository
The page moved from `machines/sorting_line.html` in the catalogue repository to this repository's `index.html`, with its own GitHub Pages link.

## 2026-11-24 — Performance v2 (preview at `/v2/`)
Following a teacher's review (lazy loading, loading indicator, touch controls), I measured the page: 764 draw calls per frame, a 4096 px shadow map recalculated on every frame, drawing even while idle, and a blank screen while the page builds. v2 was built next to v1, which is left unchanged:
- **Draw calls:** parts that never move are merged, identical materials are shared, and all panels are drawn with instancing. 764 → 224 draw calls.
- **Shadows:** 2048 px shadow map, recalculated only when a big part moves (at most 10 times a second); panels don't cast shadows.
- **Idle:** nothing is drawn while idle or paused; retina sharpness is capped at 1.5×.
- **Quality:** Auto / High / Low. Auto drops to Low below 28 fps.
- **Loading screen** with steps.
- **Libraries:** three.js and the shared parts are separate files that the browser caches.
- **Phone layout:** the side panel starts collapsed, the button bar is compact, the status panel folds, and the overview steps back on portrait screens.
- **Full-line groundwork:** machine detail by distance (the AOI head and gantry are only drawn when close or with the cover open) and an instancing helper for feeders and components.

The owner will review v2 before it replaces the main page.

## 2026-11-25 — Unloader pusher corrected again (new top-view video)
The owner filmed the unloader's pusher section from above. The video shows:
1. The panel comes to the end sensor while the pusher waits at its reference point, raised.
2. The shuttle lines up with the free slot and the **conveyor belts drive the panel into the magazine as far as they reach**.
3. The pusher then lowers behind the trailing edge and **pushes the panel home**. The pusher is a black lever on a belt actuator (red belt) beside the conveyor. It **stops at the magazine entrance and never goes into the magazine**.
4. The lever lifts and returns to its reference point.

Model changes (`handling_parts.js`, shared by the handling line and the sorting line):
- The actuator now runs to the magazine entrance.
- The lever pivots on its carriage, with a paddle at the tip.
- Stored panels sit with the trailing edge just inside the entrance.

The new step sequence is in the sorting line `unloaderRun` and the handling line UNLOAD `run`. A new **Pusher** camera view (top view with X-ray, following the shuttle) is on both pages.

## 2026-11-25 — v2 is now the main version
The owner approved v2: the site root (`index.html`, `app.js`, `lib/`) is now the fast version; the previous single-file page moved to `v1/index.html`.

## 2026-12-08 — Layout, people and magazine flow (owner's "Sorting line details" slides)
- **Setup:**
  - "Panels in loader" is replaced by **Magazines to sort** (default 6); every magazine is full.
  - The conveyor and flipper width equals the magazine width.
  - Magazine labels are coloured by width: 164 black, 175 yellow, 190 green, 212 blue.
  - Panels are assembled PCBs with all SMT components. Panels on the conveyor near the camera show the full components; panels in magazines or far away use a light version.
- **Floor:**
  - Behind the line, four racks: PENTRU SORTARE, SORTAT, DEFECT LINE and EMPTY MAGAZINES, plus a spare-magazine stack.
  - In front of the line, the glass **analysis room** with the remote PC (same screen as the AOI), a microscope bench and the defect magazine rack.
  - At the back, a simplified other SMT line.
- **People:**
  - A strong **handler**: on START he loads 3 full magazines from PENTRU SORTARE. He also swaps empty loader magazines (empty ones go to the empty-magazine area). When both good magazines are full he carries them to SORTAT and puts empty ones in. When the defect magazine is full he carries it to the defect line.
  - A **quality technician**: works at the microscope and walks to the remote PC for every judgement (PASS / FAIL are active only once he is there). He carries defect magazines into the analysis room.
- **Removed:** the "Replace magazine" button.
- **New views:** Analysis room and Handler (follow).

## 2026-12-08 — More space, remote-judgement fix, demo fill, minimise, AOI views
- **More space:**
  - racks 2 m behind the line
  - 1.2 m between rack rows and 1.56 m between the left and right rack groups
  - analysis room 5 × 4 m, 2.5 m in front of the line
  - other SMT line moved further away
- **Bug fixed:** the technician no longer walks out of the room on the way from the bench to the remote PC (route through the shared point inside the door).
- **Demo button:** "Fill defect magazine (Mag 3)" fills Mag 3 with demo defect panels (not counted in the run), so you can watch the handler and the technician.
- **Minimise buttons:** on the title, the line status and both AOI views (remembered).
- **AOI inspection** uses the same sequence as the catalogue AOI page: fiducials, 5 × 4 FOVs, 2D colour strobes and 4 moiré phases, with FOV tiles. It has the **TOP CAMERA · 2D** and **3D HEIGHT MAP** views. The AOI now takes about 18 s per panel, so it is the line's bottleneck (as on a real line).
