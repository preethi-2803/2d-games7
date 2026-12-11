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
    focus: () => {},
    getContext: () => ({
      clearRect: () => {},
      fillRect: () => {},
      strokeRect: () => {},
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
  'window.addEventListener("DOMContentLoaded", () => { initGame(); window.__TEST_EXPORTS__ = { PHASE_REGISTRY, STAGE_SELECT_KEYS, TUTORIAL_BY_PHASE, state }; });'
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

console.log("ALL REGRESSION TESTS PASSED (20/20 stages verified)");
