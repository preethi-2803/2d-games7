# G1715: Conduit Bimetallic — Phases 1–5

**Conduit Bimetallic** is a 2D Action-Puzzle game built with pure **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript** (zero external libraries), architected around `PHASE_REGISTRY` to support 5 levels and 20 phases.

## Main Menu

The animated title screen offers **Play Game** (starts Stage 1), **Level Select** (only implemented and unlocked stages can be entered), **How to Play**, and **Credits**. Returning to the menu preserves the current cumulative score and progression unlocks for the current browser session. Stages without a registry implementation appear as unavailable in Level Select.

## Project Structure

- `index.html` — Responsive industrial HUD, Canvas viewport, phase-aware tutorial panel, dynamic controls bar, and menu overlays.
- `style.css` — Industrial neon dark theme (neon blue, orange, yellow, green, and red accents) and responsive breakpoints.
- `game.js` — Shared Canvas 2D engine, procedural Web Audio API synthesizer (`AudioEngine`), Phases 1–4, and Phase 5 final-stage challenges.
- `README.md` — Controls and gameplay instructions for Phases 1–5.

## How to Run

Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox) or serve the directory over a local static web server.

---

## Phase 1: Introduction & Game Foundation

### Controls (Phase 1)
| Key | Action |
| --- | --- |
| `LEFT` / `RIGHT` Arrow | Move technician left and right |
| `A` / `D` | Bend the bimetallic thermal strip (cool / heat) |
| `SPACE` | Activate circuit latch |
| `E` | Interact / inspect nearby substation equipment |
| `ESC` | Pause / resume game |

### Mechanics (Phase 1)
1. Adjust the bimetallic thermal strip (`A` / `D`) to regulate plasma conduit temperature.
2. Reach the `73°C–77°C` window around `75°C` until the circuit indicator turns green (`TEMPERATURE MATCHED`).
3. Press `SPACE` to engage the circuit latch, view your score, and click **CONTINUE TO PHASE 2**.

---

## Phase 2: Basic Bimetallic Bending

### Controls (Phase 2)
| Key | Action |
| --- | --- |
| `UP` Arrow | Increase temperature (bends strip right toward positive angles) |
| `DOWN` Arrow | Decrease temperature (bends strip left toward negative angles) |
| `SPACE` | Check the strip's position against the target marker |
| `ESC` | Pause / resume game |

### Mechanics (Phase 2)
1. Heating above `25°C` expands the copper layer faster than invar/steel, smoothly bending the central strip right (`+°`). Cooling below `25°C` bends it left (`-°`).
2. Align the central strip with the `30.0°` visual target marker (`27.5°–32.5°` safe zone) and press `SPACE` to trigger **`SUCCESS`**.
3. Click **CONTINUE TO PHASE 3** to unlock and enter Phase 3.

---

## Phase 3: Heat Threshold Challenge

### Objective
Heat the central bimetallic strip inside **Thermal Lab 03** from `25°C` to the **`100°C` circuit threshold** (`98°C–102°C` success range) and activate the high-voltage laboratory circuit.

### Controls (Phase 3)
| Key | Action |
| --- | --- |
| `UP` Arrow | Increase temperature smoothly |
| `DOWN` Arrow | Decrease temperature smoothly |
| `SPACE` | Activate the laboratory circuit |
| `ESC` | Pause / resume game |

### Mechanics (Phase 3)
1. **Temperature-Reactive Strip**: As temperature rises from `25°C` toward `100°C`, the central bimetallic strip bends smoothly toward the `100°C` contact terminal (`42.0°`).
2. **Threshold Lock (`98°C–102°C`)**: Outside the target window, the circuit remains `INACTIVE` (or warns `TOO LOW` / `TOO HIGH` / `OVERHEAT`). Entering `98°C–102°C` turns the target indicator and relay **GREEN** (`READY (SPACE)`).
3. **Circuit Activation & Phase 4 Unlock**: Pressing `SPACE` in range triggers the electrical surge animation, displays **PHASE 3 COMPLETED** with your score breakdown, and unlocks the **Phase 4 Coming Next** placeholder via **CONTINUE TO PHASE 4**.

---

## Phase 4: First Circuit Challenge

### Objective
Energize Circuit A, then Circuit B, and bring the Main Relay online. Phase 5 is unlocked after the Phase 4 victory screen.

### Controls (Phase 4)
| Key | Action |
| --- | --- |
| `A` / `D` | Cool / heat the selected Circuit A (Blue) by 1°C per tap; hold for smooth adjustment |
| `LEFT` / `RIGHT` Arrow | Cool / heat the selected Circuit B (Orange) by 1°C per tap; hold for smooth adjustment |
| `TAB` | Switch selected circuit after Circuit A has been activated |
| `SPACE` | Activate the selected circuit when it is in range; press again after both circuits are active to engage the Main Relay |
| `ESC` | Pause / resume game |

### Mechanics (Phase 4)
1. Both circuits start at `25°C`. Circuit A must stay selected and reach `73°C–77°C` (target `75°C`); press `SPACE` to latch it. Its blue electrical path remains energized.
2. Circuit B stays locked until Circuit A is latched. Press `TAB` to select Circuit B, tune it to `98°C–102°C` (target `100°C`), and press `SPACE` to latch its orange path.
3. With both circuits activated, press `SPACE` again to energize the Main Relay. The relay-online sequence leads to the **PHASE 4 COMPLETED** screen. Continue to unlock the Phase 5 placeholder; Phase 5 gameplay is not implemented.
4. **Restart** resets Phase 4 temperatures, circuit locks, relay, and phase score. **Main Menu** returns to the phase selection menu. Use **NEXT** on the tutorial panel to review all six Phase 4 steps; after the last step, **RESTART TIPS** loops back to the beginning.

---

## Level 2: Stages 5–8

### Controls (Stages 5–8)
| Key | Action |
| --- | --- |
| `LEFT` / `RIGHT` Arrow | Move technician and collect moving energy tokens (Stages 7–8) |
| `A` / `D` | Cool / heat the selected strip (`1°C` per tap; hold for smooth tuning) |
| `TAB` | Select the next circuit strip |
| `SPACE` | Latch the selected strip in its green target range |
| `ESC` | Pause / resume |

### Stage Descriptions
1. **Stage 5 — Multiple Strips (Beginner Thermal Puzzle):** Tune and latch two independent strips in sequence: **North Strip** (`66°C–70°C`, target `68°C`) and **South Strip** (`92°C–96°C`, target `94°C`).
2. **Stage 6 — Temperature Balance (Multi-Zone Thermal Challenge):** Balance three buses across distinct thermal ranges in order: **Cool Bus** (`56°C–60°C`), **Mid Bus** (`80°C–84°C`), and **Hot Bus** (`104°C–108°C`).
3. **Stage 7 — Energy Tokens (Two-Step Circuit Puzzle):** Step 1: Move with `LEFT` / `RIGHT` to collect `3` moving energy tokens (`SPACE` stays locked until all tokens are collected). Step 2: Tune the **Token Gate** to `76°C–80°C` (target `78°C`) and press `SPACE` to complete.
4. **Stage 8 — Wind Challenge (Combined Mechanics):** Navigate crosswind using the green **Wind Shelter** bays to collect `3` moving tokens, tune **Leeward Bus** (`70°C–74°C`) and **Crosswind Bus** (`96°C–100°C`) in order, and activate only during **SAFE** timing windows (avoiding `WARNING` and `SURGE`).

Completing each stage updates **Level Select** (`COMPLETED` / `AVAILABLE` / `LOCKED`), adds to the cumulative score, and unlocks the next stage in sequence (`Stage 5 -> 6 -> 7 -> 8 -> 9`).

---

## Level 3: Stages 9–12

### Controls (Stages 9–12)
| Key | Action |
| --- | --- |
| `LEFT` / `RIGHT` Arrow | Move technician and collect wind-shifted energy tokens (Stages 10–12) |
| `A` / `D` | Cool / heat the selected bus (`1°C` per tap; hold for smooth tuning) |
| `TAB` | Select the next bus |
| `SPACE` | Activate the selected bus in range (only during `SAFE` windows on surge stages) |
| `ESC` | Pause / resume |

### Stage Descriptions
1. **Stage 9 — First Electrical Surge:** Tune **Surge Bus** to `82°C–86°C` (target `84°C`), watch the `SAFE` / `WARNING` / `SURGE` countdown bar, and activate only during `SAFE` windows.
2. **Stage 10 — Safe Timing:** Collect `1` moving timing token in light crosswind (`10`), then tune and activate **Entry Bus** (`72°C–76°C`) and **Timing Bus** (`100°C–104°C`) in order during `SAFE` windows.
3. **Stage 11 — Combined Challenges:** Collect `2` wind-shifted tokens (`windStrength: 28`), then tune and latch **West Bus** (`64°C–68°C`) and **East Bus** (`94°C–98°C`) in sequence.
4. **Stage 12 — Advanced Circuit:** Combines crosswind (`34`), `2` moving tokens, `SAFE` / `WARNING` / `SURGE` timing, three thermal ranges (`North 62–66°C`, `Center 86–90°C`, `South 110–114°C`), and a non-linear activation sequence (**Center → North → South**). Completing Stage 12 unlocks Stage 13 (Level 4).

---

## Phase 5: Final Circuit (Stages 17–20)

### Controls
| Key | Action |
| --- | --- |
| `LEFT` / `RIGHT` Arrow | Move the technician and collect moving energy tokens |
| `A` / `D` | Cool / heat the selected circuit; each tap changes 1°C, holding adjusts smoothly |
| `TAB` | Select the next circuit |
| `SPACE` | Activate a circuit in sequence, or engage the final relay after all buses are online |
| `ESC` | Pause / resume |

### Stage Progression
1. **Stage 17 — Final Training:** Collect one token and tune the training bus to `63°C–67°C` (target `65°C`).
2. **Stage 18 — Master Thermal Control:** Collect two tokens, manage crosswind, and activate two buses in order at `73°C–77°C` and `93°C–97°C`.
3. **Stage 19 — Ultimate Challenge:** Collect three wind-blown tokens, activate three buses in order at their displayed ranges, and avoid activating during the electrical SURGE window. Wait for SAFE.
4. **Stage 20 — Final Circuit:** Collect three tokens, tune and activate all three phase buses in order during SAFE windows, then press `SPACE` again to engage the final relay.

Each completed stage adds to the carried score and completed-stage record. Stage 20 displays the final score and all completed stages. **Play Again** starts a fresh Stage 17 run; **Main Menu** returns to the main menu. Restarting a stage resets its circuits, tokens, wind, and stage score without erasing score already earned in earlier stages.

## Automated Regression Testing

Run the Node.js regression suite to verify all 20 stages, thermal/circuit configurations, tutorial coverage, and initial state:

```bash
node --check game.js
node test_regression.js
```
