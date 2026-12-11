/* ==========================================================================
   G1715: CONDUIT BIMETALLIC — Automated Regression Test Suite
   Runs under Node.js (zero external dependencies)
   ========================================================================== */

import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const gameSource = fs.readFileSync(path.join(__dirname, "game.js"), "utf8");

function createMockElement(tag = "div") {
  const listeners = {};
  const classSet = new Set();
  return {
    tagName: tag.toUpperCase(),
    textContent: "",
    innerHTML: "",
    disabled: false,
    title: "",
    dataset: {},
    style: {},
    children: [],
    classList: {
      add: (...cls) => cls.forEach((c) => classSet.add(c)),
      remove: (...cls) => cls.forEach((c) => classSet.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classSet.has(c)) classSet.delete(c);
          else classSet.add(c);
        } else if (force) {
          classSet.add(c);
        } else {
          classSet.delete(c);
        }
      },
      contains: (c) => classSet.has(c)
    },
    setAttribute: () => {},
    getAttribute: () => null,
    append: (...nodes) => {},
    appendChild: (node) => node,
    replaceChildren: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => {
      listeners[ev] = listeners[ev] || [];
      listeners[ev].push(fn);
    },
    click: () => {
      (listeners["click"] || []).forEach((fn) => fn());
    },
    focus: () => {},
    getContext: () => ({
      clearRect: () => {},
      fillRect: () => {},
      strokeRect: () => {},
      rect: () => {},
      roundRect: () => {},
      clip: () => {},
      beginPath: () => {},
      closePath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      arc: () => {},
      ellipse: () => {},
      quadraticCurveTo: () => {},
      fill: () => {},
      stroke: () => {},
      save: () => {},
      restore: () => {},
      translate: () => {},
      rotate: () => {},
      scale: () => {},
      fillText: () => {},
      measureText: () => ({ width: 10 }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      setLineDash: () => {}
    })
  };
}

const storageMap = new Map();
const elementsById = new Map();

const docListeners = {};
const winListeners = {};

const mockDocument = {
  hidden: false,
  getElementById: (id) => {
    if (!elementsById.has(id)) {
      elementsById.set(id, createMockElement(id.includes("Canvas") ? "canvas" : "div"));
    }
    return elementsById.get(id);
  },
  createElement: (tag) => createMockElement(tag),
  createDocumentFragment: () => ({ append: () => {}, appendChild: () => {} }),
  querySelector: () => createMockElement(),
  querySelectorAll: () => [],
  addEventListener: (ev, fn) => {
    docListeners[ev] = docListeners[ev] || [];
    docListeners[ev].push(fn);
  }
};

const mockWindow = {
  document: mockDocument,
  localStorage: {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k)
  },
  addEventListener: (ev, fn) => {
    winListeners[ev] = winListeners[ev] || [];
    winListeners[ev].push(fn);
  },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  performance: { now: () => 1000 },
  AudioContext: class {
    constructor() {
      this.state = "running";
      this.currentTime = 0;
      this.destination = {};
    }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    createOscillator() {
      return {
        type: "sine",
        frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {},
        disconnect: () => {},
        start: () => {},
        stop: () => {},
        onended: null
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {},
        disconnect: () => {}
      };
    }
  }
};

const context = vm.createContext({
  window: mockWindow,
  document: mockDocument,
  localStorage: mockWindow.localStorage,
  performance: mockWindow.performance,
  requestAnimationFrame: mockWindow.requestAnimationFrame,
  cancelAnimationFrame: mockWindow.cancelAnimationFrame,
  setTimeout,
  clearTimeout,
  console,
  Math,
  Number,
  Array,
  Object,
  Set,
  Map,
  JSON
});

// Expose PHASE_REGISTRY & STAGE_SELECT_KEYS for verification
const instrumentedSource = gameSource.replace(
  'window.addEventListener("DOMContentLoaded", initGame);',
  'window.addEventListener("DOMContentLoaded", () => { initGame(); window.__TEST_EXPORTS__ = { PHASE_REGISTRY, STAGE_SELECT_KEYS, TUTORIAL_BY_PHASE, state, formatCountdownMMSS, gameLoop, startPhase, resetPhaseState }; });'
);

vm.runInContext(instrumentedSource, context);
(winListeners["DOMContentLoaded"] || []).forEach((fn) => fn());
(docListeners["DOMContentLoaded"] || []).forEach((fn) => fn());
(winListeners["load"] || []).forEach((fn) => fn());

const exports = mockWindow.__TEST_EXPORTS__;
assert(exports, "Expected __TEST_EXPORTS__ to be populated after initGame()");

// 1. Verify all 20 stages in STAGE_SELECT_KEYS
assert.strictEqual(exports.STAGE_SELECT_KEYS.length, 20, "Campaign must have exactly 20 stages");

exports.STAGE_SELECT_KEYS.forEach((key, idx) => {
  const stageNum = idx + 1;
  const cfg = exports.PHASE_REGISTRY[key];
  assert(cfg, `Missing PHASE_REGISTRY entry for stage ${stageNum} (${key})`);
  assert.strictEqual(cfg.implemented, true, `Stage ${stageNum} (${key}) must be implemented`);
  assert(cfg.name && cfg.name.length > 0, `Stage ${stageNum} (${key}) must have a name`);
  assert(typeof cfg.timeLimit === "number" && cfg.timeLimit >= 55 && cfg.timeLimit <= 150, `Stage ${stageNum} (${key}) must have a balanced timeLimit`);
  if (key.startsWith("5-")) {
    assert(Array.isArray(cfg.circuits) && cfg.circuits.length > 0, `Stage ${stageNum} (${key}) must have circuits`);
    cfg.circuits.forEach((c, cIdx) => {
      assert(c.matchMinTemp <= c.targetTemp && c.targetTemp <= c.matchMaxTemp, `Stage ${stageNum} circuit ${cIdx} has invalid targetTemp`);
      assert(c.minTemp < c.maxTemp, `Stage ${stageNum} circuit ${cIdx} has invalid min/max temp`);
    });
  }
});

// 2. Verify tutorial entries exist for all 20 stages
exports.STAGE_SELECT_KEYS.forEach((key) => {
  const tips = exports.TUTORIAL_BY_PHASE[key];
  assert(Array.isArray(tips) && tips.length > 0, `Missing tutorial tips for ${key}`);
});

// 3. Verify initial state
assert.strictEqual(exports.state.mode, "START", "Initial mode should be START");
assert.strictEqual(exports.PHASE_REGISTRY["1-1"].unlocked, true, "Stage 1 must be unlocked initially");

// 4. Verify tutorial close, gameplay continuity, How to Play reopen, and 6-step navigation
mockDocument.getElementById("btnStartGame").click();
assert.strictEqual(exports.state.mode, "PLAYING", "Game should enter PLAYING mode on start");
const tutorialPanel = mockDocument.getElementById("tutorialPanel");
const btnTutorialClose = mockDocument.getElementById("btnTutorialClose");
const btnTutorialNext = mockDocument.getElementById("btnTutorialNext");
const tutorialStepCounter = mockDocument.getElementById("tutorialStepCounter");
const btnHowToHud = mockDocument.getElementById("btnHowToHud");

assert.strictEqual(tutorialPanel.classList.contains("hidden"), false, "Tutorial panel should be visible on level start");
btnTutorialClose.click();
assert.strictEqual(tutorialPanel.classList.contains("hidden"), true, "Tutorial panel should be hidden after clicking Close");
assert.strictEqual(exports.state.mode, "PLAYING", "Closing tutorial must not pause or restart gameplay");

btnHowToHud.click();
assert.strictEqual(tutorialPanel.classList.contains("hidden"), false, "How to Play should remove hidden class from tutorial panel");

// Navigate through all 6 steps and verify RESTART TIPS
for (let step = 1; step < 6; step++) {
  btnTutorialNext.click();
  assert.strictEqual(tutorialStepCounter.textContent, `${step + 1} / 6`, `Step counter should be ${step + 1} / 6`);
}
assert.strictEqual(btnTutorialNext.textContent, "RESTART TIPS", "Step 6 should show RESTART TIPS");
btnTutorialNext.click();
assert.strictEqual(tutorialStepCounter.textContent, "1 / 6", "RESTART TIPS should reset to 1 / 6");

// 5. Time-limit system tests
assert.strictEqual(exports.formatCountdownMMSS(0), "00:00", "0s should format as 00:00");
assert.strictEqual(exports.formatCountdownMMSS(9), "00:09", "9s should format as 00:09");
assert.strictEqual(exports.formatCountdownMMSS(65), "01:05", "65s should format as 01:05");
assert.strictEqual(exports.formatCountdownMMSS(130), "02:10", "130s should format as 02:10");

// Timer increments only during PLAYING, not PAUSED/FAILED/COMPLETED
exports.resetPhaseState("1-1");
exports.state.mode = "PLAYING";
const t0 = exports.state.phaseTime;
exports.gameLoop(1020);
assert(exports.state.phaseTime > t0, "phaseTime should increment during PLAYING");

for (const nonPlayingMode of ["PAUSED", "FAILED", "COMPLETED"]) {
  exports.state.mode = nonPlayingMode;
  const frozen = exports.state.phaseTime;
  exports.gameLoop(1040);
  assert.strictEqual(exports.state.phaseTime, frozen, `phaseTime must remain unchanged during ${nonPlayingMode}`);
}

// Restarting a stage and moving to next stage reset elapsed time
exports.state.phaseTime = 25;
exports.resetPhaseState("1-1");
assert.strictEqual(exports.state.phaseTime, 0, "Restarting stage must reset phaseTime to 0");
exports.state.phaseTime = 30;
exports.resetPhaseState("1-2");
assert.strictEqual(exports.state.phaseTime, 0, "Moving to next stage must reset phaseTime to 0");

// Timeout triggers FAILED state once across all 20 stages individually
for (const phaseKey of exports.STAGE_SELECT_KEYS) {
  const cfg = exports.PHASE_REGISTRY[phaseKey];
  assert(typeof cfg.timeLimit === "number" && cfg.timeLimit > 0, `${phaseKey} must have positive timeLimit`);

  // Verify 15-second warning threshold
  exports.resetPhaseState(phaseKey);
  exports.state.mode = "PLAYING";
  exports.state.phaseTime = Math.max(0, cfg.timeLimit - 17);
  exports.gameLoop(1050);
  const timerEl = mockDocument.getElementById("p5TimerStatus");
  assert(!timerEl.className.includes("status-text-error"), `${phaseKey} should not warn above 15s (got: ${timerEl.className})`);
  exports.state.phaseTime = Math.max(0, cfg.timeLimit - 15);
  exports.gameLoop(1055);
  assert(timerEl.className.includes("status-text-error"), `${phaseKey} should warn at <= 15s`);

  // Verify timeout transition to FAILED and no duplicate transitions
  exports.state.phaseTime = cfg.timeLimit;
  exports.gameLoop(1060);
  assert.strictEqual(exports.state.mode, "FAILED", `Timeout on ${phaseKey} should trigger FAILED`);
  const frozenAtFail = exports.state.phaseTime;
  exports.gameLoop(1080);
  assert.strictEqual(exports.state.mode, "FAILED", `Timeout on ${phaseKey} should stay FAILED`);
  assert.strictEqual(exports.state.phaseTime, frozenAtFail, `Timeout on ${phaseKey} should not advance phaseTime after FAILED`);
}

console.log("ALL REGRESSION TESTS PASSED (20/20 stages + tutorial + full 20-stage timeout suite verified)");
