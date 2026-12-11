/* ==========================================================================
   G1715: CONDUIT BIMETALLIC — 5-Phase / 20-Stage Campaign Engine
   Pure HTML5 Canvas + CSS3 + Vanilla JavaScript (Zero external libraries)
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Extensible Architecture Registry (Designed for 5 Levels / 20 Phases)
  // --------------------------------------------------------------------------
  const GAME_META = {
    title: "CONDUIT BIMETALLIC",
    totalLevels: 5,
    phasesPerLevel: 4,
    totalPhases: 20,
    canvasWidth: 1200,
    canvasHeight: 600,
    floorY: 492,
    wallThickness: 48
  };

  // Phase configuration table allows future phases (3..20) to plug in new
  // thermal targets, dual strips, or conduit layouts without altering core loop.
  const PHASE_REGISTRY = {
    "1-1": {
      level: 1,
      phase: 1,
      name: "Substation Introduction",
      subtitle: "",
      implemented: true,
      unlocked: true,
      targetTemp: 75,
      matchMinTemp: 73,
      matchMaxTemp: 77,
      ambientTemp: 24,
      maxTemp: 112,
      minAngle: -15,
      maxAngle: 60,
      startAngle: 0,
      timeLimit: 60
    },
    "1-2": {
      level: 1,
      phase: 2,
      name: "Basic Bimetallic Bending",
      subtitle: "Phase 2: Basic Bimetallic Bending",
      implemented: true,
      unlocked: true,
      startTemp: 25,
      neutralTemp: 25,
      minTemp: -10,
      maxTemp: 110,
      anglePerDegC: 0.6, // +0.6° per °C above 25°C; negative when cooled below 25°C
      tempAdjustSpeed: 22, // °C per second while holding UP or DOWN arrow
      targetAngle: 30,
      matchMinAngle: 27.5,
      matchMaxAngle: 32.5,
      minAngle: -21,
      maxAngle: 51,
      startAngle: 0,
      timeLimit: 55
    },
    "1-3": {
      level: 1,
      phase: 3,
      name: "Heat Threshold Challenge",
      subtitle: "Phase 3: Heat Threshold Challenge",
      implemented: true,
      unlocked: false,
      startTemp: 25,
      neutralTemp: 25,
      minTemp: 10,
      maxTemp: 135,
      targetTemp: 100,
      matchMinTemp: 98,
      matchMaxTemp: 102,
      anglePerDegC: 0.56, // 25°C -> 0°, 100°C -> 42.0°, 135°C -> 61.6°
      tempAdjustSpeed: 24, // Smooth & responsive °C/s while holding UP or DOWN
      minAngle: -8.4,
      maxAngle: 61.6,
      startAngle: 0,
      timeLimit: 60
    },
    "1-4": {
      level: 1,
      phase: 4,
      name: "First Circuit Challenge",
      subtitle: "Phase 4: First Circuit Challenge",
      implemented: true,
      unlocked: false,
      circuitA: {
        startTemp: 25,
        neutralTemp: 25,
        minTemp: 10,
        maxTemp: 115,
        targetTemp: 75,
        matchMinTemp: 73,
        matchMaxTemp: 77,
        anglePerDegC: 0.6, // 25°C -> 0°, 75°C -> 30.0°
        tempAdjustSpeed: 22
      },
      circuitB: {
        startTemp: 25,
        neutralTemp: 25,
        minTemp: 10,
        maxTemp: 135,
        targetTemp: 100,
        matchMinTemp: 98,
        matchMaxTemp: 102,
        anglePerDegC: 0.52, // 25°C -> 0°, 100°C -> 39.0°
        tempAdjustSpeed: 24
      },
      timeLimit: 75
    },
    "1-5": {
      level: 2,
      phase: 5,
      name: "Phase 5 Coming Next",
      subtitle: "",
      implemented: false,
      unlocked: false
    },
    "5-5": {
      level: 2,
      phase: 5,
      stageNumber: 5,
      name: "Multiple Strips",
      subtitle: "Level 2 · Stage 5: Multiple Strips",
      objective: "Tune and latch both independent strips in sequence: North 66–70°C, then South 92–96°C.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "NORTH STRIP", targetTemp: 68, minTemp: 10, maxTemp: 115, matchMinTemp: 66, matchMaxTemp: 70 },
        { name: "SOUTH STRIP", targetTemp: 94, minTemp: 10, maxTemp: 125, matchMinTemp: 92, matchMaxTemp: 96 }
      ],
      requiredTokens: 0,
      tokenScore: 0,
      windStrength: 0,
      surgeWindow: false,
      activationOrder: [0, 1],
      timeLimit: 70
    },
    "5-6": {
      level: 2,
      phase: 6,
      stageNumber: 6,
      name: "Temperature Balance",
      subtitle: "Level 2 · Stage 6: Temperature Balance",
      objective: "Balance three buses at 56–60°C, 80–84°C, and 104–108°C, then latch them in order.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "COOL BUS", targetTemp: 58, minTemp: 10, maxTemp: 110, matchMinTemp: 56, matchMaxTemp: 60 },
        { name: "MID BUS", targetTemp: 82, minTemp: 10, maxTemp: 120, matchMinTemp: 80, matchMaxTemp: 84 },
        { name: "HOT BUS", targetTemp: 106, minTemp: 10, maxTemp: 130, matchMinTemp: 104, matchMaxTemp: 108 }
      ],
      requiredTokens: 0,
      tokenScore: 0,
      windStrength: 0,
      surgeWindow: false,
      activationOrder: [0, 1, 2],
      timeLimit: 85
    },
    "5-7": {
      level: 2,
      phase: 7,
      stageNumber: 7,
      name: "Energy Tokens",
      subtitle: "Level 2 · Stage 7: Energy Tokens",
      objective: "Collect three moving energy tokens, then tune the Token Gate to 76–80°C and activate it.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "TOKEN GATE", targetTemp: 78, minTemp: 10, maxTemp: 120, matchMinTemp: 76, matchMaxTemp: 80 }
      ],
      requiredTokens: 3,
      tokenScore: 125,
      windStrength: 18,
      surgeWindow: false,
      activationOrder: [0],
      timeLimit: 80
    },
    "5-8": {
      level: 2,
      phase: 8,
      stageNumber: 8,
      name: "Wind Challenge",
      subtitle: "Level 2 · Stage 8: Wind Challenge",
      objective: "Collect three tokens through crosswind, shelter in green safe bays, and latch both buses during SAFE windows.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "LEEWARD BUS", targetTemp: 72, minTemp: 10, maxTemp: 120, matchMinTemp: 70, matchMaxTemp: 74 },
        { name: "CROSSWIND BUS", targetTemp: 98, minTemp: 10, maxTemp: 130, matchMinTemp: 96, matchMaxTemp: 100 }
      ],
      requiredTokens: 3,
      tokenScore: 110,
      windStrength: 44,
      safeZones: [{ min: 135, max: 285 }, { min: 520, max: 680 }, { min: 920, max: 1070 }],
      surgeWindow: true,
      surgeCycleSeconds: 8,
      surgeWarningSeconds: 1.5,
      surgeStartSeconds: 4.5,
      surgeDurationSeconds: 1.5,
      activationOrder: [0, 1],
      timeLimit: 95
    },
    "5-9": {
      level: 3,
      phase: 9,
      stageNumber: 9,
      name: "First Electrical Surge",
      subtitle: "Level 3 · Stage 9: First Electrical Surge",
      objective: "Tune the Surge Bus to 84°C in range, watch the warning pulse, and activate only during SAFE windows.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "SURGE BUS", targetTemp: 84, minTemp: 10, maxTemp: 120, matchMinTemp: 82, matchMaxTemp: 86 }
      ],
      requiredTokens: 0,
      tokenScore: 0,
      windStrength: 0,
      surgeWindow: true,
      surgeCycleSeconds: 9,
      surgeStartSeconds: 5.5,
      surgeWarningSeconds: 2,
      surgeDurationSeconds: 1.5,
      activationOrder: [0],
      timeLimit: 65
    },
    "5-10": {
      level: 3,
      phase: 10,
      stageNumber: 10,
      name: "Safe Timing",
      subtitle: "Level 3 · Stage 10: Safe Timing",
      objective: "Collect one timing token, then latch both buses in order during the displayed SAFE window.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "ENTRY BUS", targetTemp: 74, minTemp: 10, maxTemp: 120, matchMinTemp: 72, matchMaxTemp: 76 },
        { name: "TIMING BUS", targetTemp: 102, minTemp: 10, maxTemp: 130, matchMinTemp: 100, matchMaxTemp: 104 }
      ],
      requiredTokens: 1,
      tokenScore: 140,
      windStrength: 10,
      surgeWindow: true,
      surgeCycleSeconds: 8,
      surgeStartSeconds: 4.8,
      surgeWarningSeconds: 1.8,
      surgeDurationSeconds: 1.2,
      activationOrder: [0, 1],
      timeLimit: 85
    },
    "5-11": {
      level: 3,
      phase: 11,
      stageNumber: 11,
      name: "Combined Challenges",
      subtitle: "Level 3 · Stage 11: Combined Challenges",
      objective: "Collect two wind-shifted tokens, then tune and activate both buses in order.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "WEST BUS", targetTemp: 66, minTemp: 10, maxTemp: 115, matchMinTemp: 64, matchMaxTemp: 68 },
        { name: "EAST BUS", targetTemp: 96, minTemp: 10, maxTemp: 125, matchMinTemp: 94, matchMaxTemp: 98 }
      ],
      requiredTokens: 2,
      tokenScore: 160,
      windStrength: 28,
      surgeWindow: false,
      activationOrder: [0, 1],
      timeLimit: 70
    },
    "5-12": {
      level: 3,
      phase: 12,
      stageNumber: 12,
      name: "Advanced Circuit",
      subtitle: "Level 3 · Stage 12: Advanced Circuit",
      objective: "Collect two wind-shifted tokens, then latch Center, North, and South buses in order during SAFE windows.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "NORTH BUS", targetTemp: 64, minTemp: 10, maxTemp: 115, matchMinTemp: 62, matchMaxTemp: 66 },
        { name: "CENTER BUS", targetTemp: 88, minTemp: 10, maxTemp: 125, matchMinTemp: 86, matchMaxTemp: 90 },
        { name: "SOUTH BUS", targetTemp: 112, minTemp: 10, maxTemp: 135, matchMinTemp: 110, matchMaxTemp: 114 }
      ],
      requiredTokens: 2,
      tokenScore: 175,
      windStrength: 34,
      surgeWindow: true,
      surgeCycleSeconds: 9,
      surgeStartSeconds: 5.5,
      surgeWarningSeconds: 1.8,
      surgeDurationSeconds: 1.4,
      activationOrder: [1, 0, 2],
      timeLimit: 105
    },
    "5-13": {
      level: 4,
      phase: 13,
      stageNumber: 13,
      name: "Strong Wind",
      subtitle: "Level 4 · Stage 13: Strong Wind",
      objective: "Use the marked shelters to cross strong crosswind and collect four tokens before latching the buses.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "RIDGE BUS", targetTemp: 70, minTemp: 10, maxTemp: 120, matchMinTemp: 68, matchMaxTemp: 72 },
        { name: "VALLEY BUS", targetTemp: 100, minTemp: 10, maxTemp: 130, matchMinTemp: 98, matchMaxTemp: 102 }
      ],
      requiredTokens: 4,
      tokenScore: 180,
      windStrength: 58,
      safeZones: [{ min: 130, max: 270 }, { min: 505, max: 655 }, { min: 925, max: 1070 }],
      surgeWindow: false,
      activationOrder: [0, 1],
      timeLimit: 70
    },
    "5-14": {
      level: 4,
      phase: 14,
      stageNumber: 14,
      name: "Multiple Electrical Hazards",
      subtitle: "Level 4 · Stage 14: Multiple Electrical Hazards",
      objective: "Collect two tokens and latch three buses in order. Each SAFE window is followed by two warning surges.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "GUARD BUS A", targetTemp: 68, minTemp: 10, maxTemp: 120, matchMinTemp: 66, matchMaxTemp: 70 },
        { name: "GUARD BUS B", targetTemp: 90, minTemp: 10, maxTemp: 125, matchMinTemp: 88, matchMaxTemp: 92 },
        { name: "GUARD BUS C", targetTemp: 108, minTemp: 10, maxTemp: 135, matchMinTemp: 106, matchMaxTemp: 110 }
      ],
      requiredTokens: 2,
      tokenScore: 190,
      windStrength: 18,
      surgeWindow: true,
      surgeCycleSeconds: 10,
      surgeStartSeconds: 4.5,
      surgeWarningSeconds: 2,
      surgeDurationSeconds: 1.2,
      surgeWindows: [
        { startSeconds: 3.2, warningSeconds: 1.5, durationSeconds: 1.0 },
        { startSeconds: 7.2, warningSeconds: 1.5, durationSeconds: 1.0 }
      ],
      secondSurgeStartSeconds: 7.5,
      activationOrder: [0, 1, 2],
      timeLimit: 95
    },
    "5-15": {
      level: 4,
      phase: 15,
      stageNumber: 15,
      name: "Time Challenge",
      subtitle: "Level 4 · Stage 15: Time Challenge",
      objective: "Collect two tokens and activate both timed buses before the 75-second countdown expires.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "TIMER BUS A", targetTemp: 76, minTemp: 10, maxTemp: 120, matchMinTemp: 74, matchMaxTemp: 78 },
        { name: "TIMER BUS B", targetTemp: 104, minTemp: 10, maxTemp: 130, matchMinTemp: 102, matchMaxTemp: 106 }
      ],
      requiredTokens: 2,
      tokenScore: 200,
      windStrength: 24,
      surgeWindow: false,
      timeLimit: 75,
      activationOrder: [0, 1]
    },
    "5-16": {
      level: 4,
      phase: 16,
      stageNumber: 16,
      name: "Complex Bimetallic Puzzle",
      subtitle: "Level 4 · Stage 16: Complex Bimetallic Puzzle",
      objective: "Collect three tokens, use safe bays, and latch three thermal buses in order during safe surge windows.",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "ENTRY STRIP", targetTemp: 64, minTemp: 10, maxTemp: 115, matchMinTemp: 62, matchMaxTemp: 66 },
        { name: "BRIDGE STRIP", targetTemp: 88, minTemp: 10, maxTemp: 125, matchMinTemp: 86, matchMaxTemp: 90 },
        { name: "FINAL STRIP", targetTemp: 110, minTemp: 10, maxTemp: 135, matchMinTemp: 108, matchMaxTemp: 112 }
      ],
      requiredTokens: 3,
      tokenScore: 220,
      windStrength: 50,
      safeZones: [{ min: 130, max: 280 }, { min: 515, max: 665 }, { min: 920, max: 1070 }],
      surgeWindow: true,
      surgeCycleSeconds: 9,
      surgeStartSeconds: 5,
      surgeWarningSeconds: 1.8,
      surgeDurationSeconds: 1.3,
      activationOrder: [0, 1, 2],
      requiresFinalRelay: true,
      timeLimit: 115
    },
    "5-17": {
      level: 5,
      phase: 17,
      stageNumber: 17,
      name: "Final Training",
      subtitle: "Phase 5 · Stage 17: Final Training",
      implemented: true,
      unlocked: false,
      circuits: [{ name: "TRAINING BUS", targetTemp: 65, minTemp: 10, maxTemp: 120, matchMinTemp: 63, matchMaxTemp: 67 }],
      requiredTokens: 1,
      windStrength: 0,
      surgeWindow: false,
      activationOrder: [0],
      timeLimit: 80
    },
    "5-18": {
      level: 5,
      phase: 18,
      stageNumber: 18,
      name: "Master Thermal Control",
      subtitle: "Phase 5 · Stage 18: Master Thermal Control",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "NORTH BUS", targetTemp: 75, minTemp: 10, maxTemp: 120, matchMinTemp: 73, matchMaxTemp: 77 },
        { name: "SOUTH BUS", targetTemp: 95, minTemp: 10, maxTemp: 125, matchMinTemp: 93, matchMaxTemp: 97 }
      ],
      requiredTokens: 2,
      windStrength: 38,
      surgeWindow: false,
      activationOrder: [0, 1],
      timeLimit: 70
    },
    "5-19": {
      level: 5,
      phase: 19,
      stageNumber: 19,
      name: "Ultimate Challenge",
      subtitle: "Phase 5 · Stage 19: Ultimate Challenge",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "NORTH BUS", targetTemp: 70, minTemp: 10, maxTemp: 120, matchMinTemp: 68, matchMaxTemp: 72 },
        { name: "CENTER BUS", targetTemp: 90, minTemp: 10, maxTemp: 125, matchMinTemp: 88, matchMaxTemp: 92 },
        { name: "SOUTH BUS", targetTemp: 110, minTemp: 10, maxTemp: 130, matchMinTemp: 108, matchMaxTemp: 112 }
      ],
      requiredTokens: 3,
      windStrength: 52,
      surgeWindow: true,
      surgeCycleSeconds: 7,
      surgeWarningSeconds: 0,
      surgeStartSeconds: 4.2,
      surgeDurationSeconds: 1.5,
      activationOrder: [0, 1, 2],
      timeLimit: 120
    },
    "5-20": {
      level: 5,
      phase: 20,
      stageNumber: 20,
      name: "Final Circuit",
      subtitle: "Phase 5 · Stage 20: Final Circuit",
      implemented: true,
      unlocked: false,
      circuits: [
        { name: "PHASE A", targetTemp: 72, minTemp: 10, maxTemp: 120, matchMinTemp: 70, matchMaxTemp: 74 },
        { name: "PHASE B", targetTemp: 92, minTemp: 10, maxTemp: 125, matchMinTemp: 90, matchMaxTemp: 94 },
        { name: "PHASE C", targetTemp: 112, minTemp: 10, maxTemp: 135, matchMinTemp: 110, matchMaxTemp: 114 }
      ],
      requiredTokens: 3,
      windStrength: 62,
      surgeWindow: true,
      surgeCycleSeconds: 7,
      surgeWarningSeconds: 0,
      surgeStartSeconds: 4.2,
      surgeDurationSeconds: 1.5,
      activationOrder: [0, 1, 2],
      requiresFinalRelay: true,
      timeLimit: 130
    }
  };

  const STAGE_SELECT_KEYS = [
    "1-1", "1-2", "1-3", "1-4",
    "5-5", "5-6", "5-7", "5-8", "5-9", "5-10", "5-11", "5-12",
    "5-13", "5-14", "5-15", "5-16",
    "5-17", "5-18", "5-19", "5-20"
  ];

  // Tutorial messages keyed by phase so each phase delivers tailored onboarding
  const TUTORIAL_BY_PHASE = {
    "1-1": [
      "Welcome to Conduit Bimetallic!",
      "Your mission is to activate the electrical circuit.",
      "Use A and D to bend the thermal strip.",
      "Watch the temperature meter carefully.",
      "Reach 75°C to unlock the circuit.",
      "Press SPACE to activate the circuit."
    ],
    "1-2": [
      "Phase 2: Basic Bimetallic Bending!",
      "Heating expands copper faster than steel, bending the strip right.",
      "Cooling contracts the strip, bending it in the opposite direction (left).",
      "Press UP ARROW to increase temperature and DOWN ARROW to decrease it.",
      "Bend the strip smoothly to the 30.0° target marker.",
      "When aligned, press SPACE to verify the strip's position!"
    ],
    "1-3": [
      "Phase 3: Heat Threshold Challenge!",
      "Heat the central bimetallic strip to reach the 100°C circuit threshold.",
      "Press UP ARROW to heat up and DOWN ARROW to cool down smoothly.",
      "Watch the strip bend toward the circuit contact as temperature rises.",
      "Stay inside the 98°C–102°C green zone (avoid overheating above 102°C).",
      "When the circuit indicator turns GREEN, press SPACE to activate!"
    ],
    "1-4": [
      "Phase 4: First Circuit Challenge — Dual-Circuit Substation!",
      "Use A / D to tune Circuit A (Blue) to 75°C (range 73–77°C).",
      "Press SPACE while Circuit A is selected to activate it and unlock Circuit B.",
      "Press TAB to switch circuits, then use LEFT / RIGHT to tune Circuit B (Orange) to 100°C.",
      "Activate Circuit B (98–102°C) with SPACE to bridge both plasma conduits.",
      "Once both circuits are active, press SPACE to bring the MAIN RELAY ONLINE!"
    ],
    "5-5": [
      "Stage 5: Two thermal strips share the same control bay.",
      "Use TAB to select North or South; A / D tunes only the selected strip.",
      "North targets 68°C (66–70°C); South targets 94°C (92–96°C).",
      "Press SPACE to latch the selected strip inside its green range.",
      "Latch North first, then South. Activated strips hold their temperature.",
      "Bring both strips online to complete Multiple Strips."
    ],
    "5-6": [
      "Stage 6: Balance three strips at three different temperatures.",
      "TAB selects Cool, Mid, and Hot buses in order.",
      "Tune them to 58°C, 82°C, and 106°C inside their displayed ranges.",
      "The circuit list shows each bus temperature and online status.",
      "SPACE only latches the next bus in the sequence.",
      "Bring all three buses online to finish Temperature Balance."
    ],
    "5-7": [
      "Stage 7: Collect three moving energy tokens before touching the gate.",
      "Use LEFT / RIGHT to move along the conduit floor.",
      "The token total is shown in the HUD; each pickup adds score.",
      "Tune the Token Gate to 78°C (76–80°C) with A / D.",
      "SPACE is rejected until all three tokens are collected.",
      "Collect three tokens, then activate the gate to finish."
    ],
    "5-8": [
      "Stage 8: Crosswind pushes tokens across the floor.",
      "Use LEFT / RIGHT to steer; the green floor bays are wind shelters.",
      "Outside shelters, gusts can nudge your movement and move tokens faster.",
      "Collect three tokens, then tune both buses to their displayed ranges.",
      "Watch the SAFE / WARNING / SURGE indicator before each activation.",
      "Latch Leeward first and Crosswind second during a safe window."
    ],
    "5-9": [
      "Stage 9: A warning pulse always precedes the electrical surge.",
      "Tune the Surge Bus to 84°C (82–86°C) while watching the timing bar.",
      "The HUD names the WARNING, SURGE, and SAFE phases with time remaining.",
      "SPACE is rejected during both WARNING and SURGE.",
      "Wait for SAFE, then activate the bus before the next warning.",
      "A safe activation completes First Electrical Surge."
    ],
    "5-10": [
      "Stage 10: Two buses must be latched inside successive safe windows.",
      "Collect the timing token; one pickup is required before either bus can latch.",
      "Tune Entry Bus to 74°C and Timing Bus to 102°C in their displayed ranges.",
      "Watch the HUD countdown: SAFE, WARNING, then SURGE.",
      "Latching during WARNING or SURGE fails safely; wait for the next SAFE window.",
      "Complete the sequence before the next window closes."
    ],
    "5-11": [
      "Stage 11 combines wind-shifted tokens with two different thermal targets.",
      "Collect two tokens while crosswind moves the pickup across the floor.",
      "Tune West Bus to 66°C and East Bus to 96°C inside their ranges.",
      "TAB selects the next bus; A / D affects only the selected bus.",
      "SPACE latches the buses in order after the token gate is satisfied.",
      "Bring both buses online to clear Combined Challenges."
    ],
    "5-12": [
      "Stage 12 combines wind-blown tokens, three thermal ranges, non-linear order, and electrical surges.",
      "Collect two moving energy tokens while crosswind pushes them across the floor.",
      "Follow the illuminated activation sequence: Center (88°C), North (64°C), then South (112°C).",
      "TAB cycles the buses; A / D tunes only the selected bus inside its green range.",
      "Watch the HUD timing bar and activate each bus only during SAFE windows.",
      "Complete the full sequence to clear Level 3 and unlock Level 4."
    ],
    "5-13": [
      "Stage 13: Strong gusts slow movement outside the green shelter bays.",
      "Move between marked shelters and collect four tokens along the floor.",
      "Wind pushes tokens; wait for a favorable drift before crossing exposed gaps.",
      "Tune Ridge Bus to 70°C and Valley Bus to 100°C inside their ranges.",
      "TAB selects the next bus; SPACE latches in order after all tokens are secured.",
      "Use shelters to cross the wind field and activate both buses."
    ],
    "5-14": [
      "Stage 14: Three electrical guards cycle through readable warning windows.",
      "Collect two tokens, then tune the selected Guard Bus to its shown range.",
      "The HUD countdown bar fills during SAFE, WARNING, and SURGE phases.",
      "Each cycle has two surges; SPACE works only during SAFE windows.",
      "TAB selects Guard A, B, then C; order errors do not consume progress.",
      "Latch all three guards in safe windows to clear the hazard array."
    ],
    "5-15": [
      "Stage 15: Complete the circuit before the 75-second countdown expires.",
      "Collect two tokens while the timer keeps counting down.",
      "Tune Timer Bus A to 76°C and Timer Bus B to 104°C in their ranges.",
      "TAB selects the next bus; SPACE activates it in order.",
      "The timer is always visible in the HUD; timeout ends the attempt.",
      "Use Restart Stage to retry after time expires."
    ],
    "5-16": [
      "Stage 16 combines tokens, three thermal strips, strong wind, and surges.",
      "Collect three tokens and use green shelters to cross exposed floor.",
      "Tune Entry, Bridge, and Final strips to their displayed temperature ranges.",
      "Follow the circuit order; only activate during SAFE windows.",
      "The final relay stays locked until all three strips are online.",
      "Engage the relay during SAFE to unlock Stage 17."
    ],
    "5-17": [
      "Final level training: learn the controls before the four-stage circuit run.",
      "Use LEFT / RIGHT to move the technician and collect the moving energy token.",
      "Use A / D to cool or heat the selected circuit; each tap changes 1°C.",
      "Reach the displayed green temperature range before activating with SPACE.",
      "The activated circuit stays latched and its energy path remains online.",
      "Collect the token, match temperature, then press SPACE to finish training."
    ],
    "5-18": [
      "Master Thermal Control: two buses must be tuned and activated in order.",
      "Collect both moving energy tokens while the crosswind shifts their paths.",
      "Use TAB to select a bus; A / D adjusts only the selected bus temperature.",
      "Activate each bus inside its displayed range with SPACE before selecting the next.",
      "Wind direction and strength are shown in the stage HUD and change over time.",
      "Latch both buses in sequence to advance to the ultimate challenge."
    ],
    "5-19": [
      "Ultimate Challenge: three buses, moving tokens, and a timed surge window.",
      "Collect three tokens, then tune the selected bus inside its green range.",
      "TAB selects buses in order; an active surge window permits activation.",
      "The surge indicator cycles between SAFE and SURGE; SPACE during SURGE is rejected.",
      "Wait for SAFE, activate the next bus, and use LEFT / RIGHT to manage wind-blown tokens.",
      "Activate all three buses in order to unlock the Final Circuit."
    ],
    "5-20": [
      "Final Circuit: the last relay requires every bus, every token, and correct order.",
      "Collect all three moving tokens; stronger wind accelerates their drift.",
      "Tune each selected bus precisely inside its green temperature range.",
      "Activate Phase A, then Phase B, then Phase C while the surge is SAFE.",
      "After all buses are online, press SPACE during SAFE to engage the final relay.",
      "Hold the last connection through the electrical surge to complete G1715."
    ]
  };

  // --------------------------------------------------------------------------
  // 2. Procedural Web Audio Synthesizer (Zero External Sound Assets Needed)
  // --------------------------------------------------------------------------
  const AudioEngine = {
    ctx: null,

    // Lazily initializes Web Audio context on first user interaction
    ensureContext() {
      if (!state.soundEnabled) return null;
      if (!this.ctx) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        } catch {
          return null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    suspend() {
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    },

    // Plays a short synthesized tone with frequency sweep and envelope
    playTone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.08) {
      const audioCtx = this.ensureContext();
      if (!audioCtx || !state.soundEnabled) return;

      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(now);
        osc.stop(now + duration);
      } catch {
        // Ignore audio scheduling errors when context is unavailable
      }
    },

    click() {
      this.playTone(540, 720, 0.07, "triangle", 0.06);
    },

    stripTick(angle) {
      // Pitch rises subtly as the bimetallic strip bends positively
      const base = 190 + Math.max(-25, angle) * 4.2;
      this.playTone(base, base + 35, 0.045, "sawtooth", 0.024);
    },

    heatTick(temp) {
      // Warm ascending hum indicating active thermal heating
      const freq = 160 + Math.max(0, temp) * 2.4;
      this.playTone(freq, freq + 28, 0.08, "triangle", 0.026);
    },

    coolTick(temp) {
      // Crisp descending tone indicating active thermal cooling
      const freq = 360 + Math.max(0, temp) * 1.1;
      this.playTone(freq, Math.max(90, freq - 45), 0.08, "sine", 0.024);
    },

    scan() {
      this.playTone(440, 880, 0.14, "sine", 0.06);
    },

    matchLock() {
      this.playTone(523.25, 783.99, 0.18, "triangle", 0.08);
    },

    errorBuzz() {
      this.playTone(170, 95, 0.24, "sawtooth", 0.09);
    },

    circuitActivate() {
      // Layered power-up chord signaling successful phase completion
      this.playTone(220, 440, 0.35, "triangle", 0.09);
      setTimeout(() => this.playTone(330, 660, 0.4, "sine", 0.08), 80);
      setTimeout(() => this.playTone(523.25, 1046.5, 0.5, "sine", 0.08), 160);
    }
  };

  // --------------------------------------------------------------------------
  // 3. Central Mutable Game State & DOM References
  // --------------------------------------------------------------------------
  let canvas, ctx;
  let animationFrameId = null;
  let phase4CompletionTimer = null;
  let lastTimestamp = 0;

  const dom = {};

  // Input state tracks held keys cleanly for smooth frame-rate-independent motion
  const keys = {
    left: false,
    right: false,
    bendCool: false, // A key (Phase 1)
    bendHeat: false, // D key (Phase 1)
    tempUp: false,   // Up Arrow (Phases 2 & 3)
    tempDown: false, // Down Arrow (Phases 2 & 3)
    p4CoolA: false,  // A key (Phase 4 Circuit A)
    p4HeatA: false,  // D key (Phase 4 Circuit A)
    p4CoolB: false,  // Left Arrow (Phase 4 Circuit B)
    p4HeatB: false,  // Right Arrow (Phase 4 Circuit B)
    p5Cool: false,
    p5Heat: false,
    p5Left: false,
    p5Right: false
  };

  // Core simulation state isolated in one object for deterministic restarts
  const state = {
    mode: "START", // START | BRIEFING | PLAYING | PAUSED | ACTIVATING | COMPLETED | PHASE5
    previousModeBeforeHowTo: "START",
    activePhaseKey: "1-1",
    completedPhaseKey: "1-1",
    soundEnabled: true,
    elapsedTime: 0,
    phaseTime: 0,
    cumulativeScore: 0,

    // Player character kinematics & animation state (used in Phase 1)
    player: {
      x: 130,
      y: GAME_META.floorY - 86,
      width: 44,
      height: 86,
      vx: 0,
      speed: 270,
      facing: 1,
      walkCycle: 0,
      isMoving: false,
      nearbyStation: null
    },

    // Bimetallic strip & thermal simulation state (Phases 1, 2 & 3)
    stripAngle: 0,
    stripAngularSpeed: 34, // degrees per second when holding A or D in Phase 1
    lastTickAngle: 0,
    lastThermalSoundTime: 0,
    currentTemperature: 24,
    wasInMatchRange: false,
    phase2Checks: 0,
    phase3Attempts: 0,

    // Phase 4 dual-circuit & main relay state
    phase4: {
      selectedCircuit: "A",
      tempA: 25,
      angleA: 0,
      wasReadyA: false,
      activatedA: false,
      tempB: 25,
      angleB: 0,
      wasReadyB: false,
      activatedB: false,
      relayOnline: false,
      liveScore: 0,
      attempts: 0,
      flashA: 0,
      flashB: 0
    },

    phase5: {
      circuits: [],
      selectedCircuit: 0,
      expectedCircuit: 0,
      playerX: 150,
      tokenX: 470,
      tokenDirection: 1,
      tokensCollected: 0,
      wind: 0,
      surgeTime: 0,
      surgeActive: false,
      surgeWarning: false,
      surgeRemaining: 0,
      surgeProgress: 0,
      surgeWindowIndex: 0,
      surgeWindowCount: 0,
      playerInSafeZone: false,
      timeRemaining: 0,
      finalRelayOnline: false,
      completedStages: []
    },

    // Circuit / verification & visual feedback state
    circuitActivated: false,
    activationTimer: 0,
    incorrectFlashTimer: 0,
    alertMessage: "",
    alertType: "", // "match" | "error" | ""
    alertTimeout: 0,
    interactToastTimer: 0,
    cameraShake: 0,

    // Tutorial & scoring progress
    tutorialIndex: 0,
    howToPageIndex: 0,
    inspectedStations: new Set(),
    completedStagesSet: new Set(),
    scoreBreakdown: {
      precision: 0,
      inspection: 0,
      time: 0,
      total: 0
    },

    // Particle pools for plasma flow, thermal vapor, and activation sparks
    plasmaNodes: [],
    sparks: []
  };

  // Phase 1 substation interactive stations (rendering, proximity & collision)
  const stations = {
    controlPanel: {
      id: "controlPanel",
      label: "Electrical Control Panel",
      x: 175,
      y: GAME_META.floorY - 122,
      width: 112,
      height: 122,
      solid: false
    },
    bimetallicStrip: {
      id: "bimetallicStrip",
      label: "Bimetallic Thermal Strip",
      x: 520,
      y: GAME_META.floorY - 165,
      width: 155,
      height: 165,
      solid: false
    },
    circuitLatch: {
      id: "circuitLatch",
      label: "Circuit Latch",
      x: 885,
      y: GAME_META.floorY - 178,
      width: 132,
      height: 178,
      solid: false
    }
  };

  // Solid boundary colliders keep the player safely inside the substation room
  const wallColliders = [
    { x: 0, y: 0, width: GAME_META.wallThickness, height: GAME_META.canvasHeight },
    { x: GAME_META.canvasWidth - GAME_META.wallThickness, y: 0, width: GAME_META.wallThickness, height: GAME_META.canvasHeight }
  ];

  // --------------------------------------------------------------------------
  // 4. Game Initialization & Event Binding
  // --------------------------------------------------------------------------
  function cacheDomElements() {
    dom.appShell = document.getElementById("appShell");
    dom.hudGameTitle = document.getElementById("hudGameTitle");
    dom.hudLevel = document.getElementById("hudLevel");
    dom.hudPhase = document.getElementById("hudPhase");
    dom.hudPhaseSubtitle = document.getElementById("hudPhaseSubtitle");
    dom.hudCurrentTemp = document.getElementById("hudCurrentTemp");
    dom.hudTempTrack = document.getElementById("hudTempTrack");
    dom.hudTempTargetZone = document.getElementById("hudTempTargetZone");
    dom.hudTempFill = document.getElementById("hudTempFill");
    dom.hudTempTargetPin = document.getElementById("hudTempTargetPin");
    dom.hudTargetLabel = document.getElementById("hudTargetLabel");
    dom.hudTargetTemp = document.getElementById("hudTargetTemp");
    dom.hudTargetSub = document.getElementById("hudTargetSub");
    dom.hudAngleLabel = document.getElementById("hudAngleLabel");
    dom.hudStripAngle = document.getElementById("hudStripAngle");
    dom.hudAngleSub = document.getElementById("hudAngleSub");
    dom.hudProgressCard = document.getElementById("hudProgressCard");
    dom.hudProgressValue = document.getElementById("hudProgressValue");
    dom.hudProgressFill = document.getElementById("hudProgressFill");
    dom.hudStatusLabel = document.getElementById("hudStatusLabel");
    dom.hudCircuitDot = document.getElementById("hudCircuitDot");
    dom.hudCircuitStatus = document.getElementById("hudCircuitStatus");

    dom.hudSingleTelemetry = document.getElementById("hudSingleTelemetry");
    dom.hudPhase4Telemetry = document.getElementById("hudPhase4Telemetry");
    dom.p4CardA = document.getElementById("p4CardA");
    dom.p4CardB = document.getElementById("p4CardB");
    dom.p4TempA = document.getElementById("p4TempA");
    dom.p4ZoneA = document.getElementById("p4ZoneA");
    dom.p4FillA = document.getElementById("p4FillA");
    dom.p4AngleA = document.getElementById("p4AngleA");
    dom.p4StatusA = document.getElementById("p4StatusA");
    dom.p4TempB = document.getElementById("p4TempB");
    dom.p4ZoneB = document.getElementById("p4ZoneB");
    dom.p4FillB = document.getElementById("p4FillB");
    dom.p4AngleB = document.getElementById("p4AngleB");
    dom.p4StatusB = document.getElementById("p4StatusB");
    dom.p4Score = document.getElementById("p4Score");
    dom.p4RelayDot = document.getElementById("p4RelayDot");
    dom.p4RelayStatus = document.getElementById("p4RelayStatus");

    dom.hudPhase5Telemetry = document.getElementById("hudPhase5Telemetry");
    dom.p5CircuitName = document.getElementById("p5CircuitName");
    dom.p5Temperature = document.getElementById("p5Temperature");
    dom.p5TargetZone = document.getElementById("p5TargetZone");
    dom.p5TemperatureFill = document.getElementById("p5TemperatureFill");
    dom.p5TargetRange = document.getElementById("p5TargetRange");
    dom.p5CircuitStatus = document.getElementById("p5CircuitStatus");
    dom.p5CircuitList = document.getElementById("p5CircuitList");
    dom.p5Score = document.getElementById("p5Score");
    dom.p5TimerStatus = document.getElementById("p5TimerStatus");
    dom.p5RunStatus = document.getElementById("p5RunStatus");
    dom.p5WindStatus = document.getElementById("p5WindStatus");
    dom.p5SurgeTrack = document.getElementById("p5SurgeTrack");
    dom.p5SurgeFill = document.getElementById("p5SurgeFill");

    dom.tutorialPanel = document.getElementById("tutorialPanel");
    dom.tutorialStepCounter = document.getElementById("tutorialStepCounter");
    dom.tutorialMessage = document.getElementById("tutorialMessage");
    dom.tutorialDots = document.getElementById("tutorialDots");
    dom.tutorialPanel = document.getElementById("tutorialPanel");
    dom.btnTutorialClose = document.getElementById("btnTutorialClose");
    dom.btnTutorialNext = document.getElementById("btnTutorialNext");

    dom.alertBanner = document.getElementById("alertBanner");
    dom.alertBannerText = document.getElementById("alertBannerText");
    dom.interactToast = document.getElementById("interactToast");
    dom.interactToastTitle = document.getElementById("interactToastTitle");
    dom.interactToastBody = document.getElementById("interactToastBody");

    dom.overlayStart = document.getElementById("overlayStart");
    dom.overlayStageBriefing = document.getElementById("overlayStageBriefing");
    dom.overlayStageFailure = document.getElementById("overlayStageFailure");
    dom.stageBriefingEyebrow = document.getElementById("stageBriefingEyebrow");
    dom.stageBriefingTitle = document.getElementById("stageBriefingTitle");
    dom.stageBriefingObjective = document.getElementById("stageBriefingObjective");
    dom.stageBriefingControls = document.getElementById("stageBriefingControls");
    dom.stageFailureTitle = document.getElementById("stageFailureTitle");
    dom.stageFailureMessage = document.getElementById("stageFailureMessage");
    dom.btnBriefingStart = document.getElementById("btnBriefingStart");
    dom.btnBriefingBack = document.getElementById("btnBriefingBack");
    dom.btnFailureRestart = document.getElementById("btnFailureRestart");
    dom.btnFailureMenu = document.getElementById("btnFailureMenu");
    dom.overlayPause = document.getElementById("overlayPause");
    dom.overlayHowTo = document.getElementById("overlayHowTo");
    dom.overlayComplete = document.getElementById("overlayComplete");
    dom.overlayPhase5 = document.getElementById("overlayPhase5");
    dom.menuViewHome = document.getElementById("menuViewHome");
    dom.menuViewLevelSelect = document.getElementById("menuViewLevelSelect");
    dom.menuViewCredits = document.getElementById("menuViewCredits");
    dom.levelSelectGrid = document.getElementById("levelSelectGrid");
    dom.menuProgressReadout = document.getElementById("menuProgressReadout");
    dom.menuScoreReadout = document.getElementById("menuScoreReadout");

    dom.btnSoundHud = document.getElementById("btnSoundHud");
    dom.btnHowToHud = document.getElementById("btnHowToHud");
    dom.btnRestartHud = document.getElementById("btnRestartHud");
    dom.btnMainMenuHud = document.getElementById("btnMainMenuHud");
    dom.btnPauseHud = document.getElementById("btnPauseHud");

    dom.btnStartGame = document.getElementById("btnStartGame");
    dom.btnOpenLevelSelect = document.getElementById("btnOpenLevelSelect");
    dom.btnOpenCredits = document.getElementById("btnOpenCredits");
    dom.btnLevelSelectBack = document.getElementById("btnLevelSelectBack");
    dom.btnCreditsBack = document.getElementById("btnCreditsBack");
    dom.btnHowToStart = document.getElementById("btnHowToStart");
    dom.btnSoundStart = document.getElementById("btnSoundStart");

    dom.btnResumeGame = document.getElementById("btnResumeGame");
    dom.btnHowToPause = document.getElementById("btnHowToPause");
    dom.btnSoundPause = document.getElementById("btnSoundPause");
    dom.btnRestartPause = document.getElementById("btnRestartPause");
    dom.btnMainMenuPause = document.getElementById("btnMainMenuPause");
    dom.btnCloseHowTo = document.getElementById("btnCloseHowTo");
    dom.howToGrid = document.getElementById("howToGrid");
    dom.howToPageIndicator = document.getElementById("howToPageIndicator");
    dom.btnHowToPrev = document.getElementById("btnHowToPrev");
    dom.btnHowToNext = document.getElementById("btnHowToNext");

    dom.completeEyebrow = document.getElementById("completeEyebrow");
    dom.completeTitle = document.getElementById("completeTitle");
    dom.completeSubtitle = document.getElementById("completeSubtitle");
    dom.scorePrecisionLabel = document.getElementById("scorePrecisionLabel");
    dom.scoreInspectLabel = document.getElementById("scoreInspectLabel");
    dom.scoreTimeLabel = document.getElementById("scoreTimeLabel");
    dom.scorePrecision = document.getElementById("scorePrecision");
    dom.scoreInspect = document.getElementById("scoreInspect");
    dom.scoreTime = document.getElementById("scoreTime");
    dom.scoreTotal = document.getElementById("scoreTotal");
    dom.btnRestartComplete = document.getElementById("btnRestartComplete");
    dom.btnMainMenuComplete = document.getElementById("btnMainMenuComplete");
    dom.btnContinuePhase2 = document.getElementById("btnContinuePhase2");

    dom.phase5CarryScore = document.getElementById("phase5CarryScore");
    dom.phase5CompletedStages = document.getElementById("phase5CompletedStages");
    dom.btnReplayFromPhase5 = document.getElementById("btnReplayFromPhase5");
    dom.btnMenuFromPhase5 = document.getElementById("btnMenuFromPhase5");

    dom.controlsPhase1 = document.getElementById("controlsPhase1");
    dom.controlsPhase2 = document.getElementById("controlsPhase2");
    dom.controlsPhase3 = document.getElementById("controlsPhase3");
    dom.controlsPhase4 = document.getElementById("controlsPhase4");
    dom.controlsPhase5 = document.getElementById("controlsPhase5");
  }

  const SAVE_STORAGE_KEY = "g1715_conduit_bimetallic_save_v1";

  function saveProgress() {
    try {
      const payload = {
        cumulativeScore: state.cumulativeScore,
        completedStages: Array.from(state.completedStagesSet),
        unlockedKeys: Object.keys(PHASE_REGISTRY).filter((k) => PHASE_REGISTRY[k].unlocked)
      };
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Number.isFinite(data.cumulativeScore) && data.cumulativeScore >= 0) {
        state.cumulativeScore = data.cumulativeScore;
      }
      if (Array.isArray(data.completedStages)) {
        data.completedStages.forEach((n) => {
          if (Number.isInteger(n) && n >= 1 && n <= 20) {
            state.completedStagesSet.add(n);
          }
        });
      }
      if (Array.isArray(data.unlockedKeys)) {
        data.unlockedKeys.forEach((k) => {
          if (PHASE_REGISTRY[k]) PHASE_REGISTRY[k].unlocked = true;
        });
      }
    } catch {
      // Ignore corrupted or unavailable storage
    }
  }

  // Initializes the game engine, DOM bindings, particle pools, and render loop
  function initGame() {
    canvas = document.getElementById("gameCanvas");
    ctx = canvas.getContext("2d");

    cacheDomElements();
    loadProgress();
    initPlasmaParticles();
    bindUIEvents();
    bindKeyboardEvents();
    showStartMenuView("HOME");
    refreshLevelSelect();
    resetPhaseState("1-1");
    setOverlayState("START");
    updateHUD();
    updateTutorialDisplay();

    lastTimestamp = performance.now();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.mode === "PLAYING") {
        setOverlayState("PAUSED");
      } else if (!document.hidden) {
        lastTimestamp = performance.now();
      }
    });
    window.addEventListener("pagehide", () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      clearTimeout(phase4CompletionTimer);
      clearTimeout(phase5CompletionTimer);
    });
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  // Populates animated plasma pulses traveling along the conduit pipeline
  function initPlasmaParticles() {
    state.plasmaNodes = [];
    for (let i = 0; i < 22; i++) {
      state.plasmaNodes.push({
        progress: i / 22,
        speed: 0.14 + (i % 3) * 0.02,
        radius: 3.5 + (i % 4)
      });
    }
  }

  // Resets simulation variables cleanly for whichever phaseKey is active
  function resetPhaseState(phaseKey) {
    const cfg = PHASE_REGISTRY[phaseKey] || PHASE_REGISTRY["1-1"];
    state.activePhaseKey = phaseKey;
    state.phaseTime = 0;

    state.player.x = 120;
    state.player.y = GAME_META.floorY - state.player.height;
    state.player.vx = 0;
    state.player.facing = 1;
    state.player.walkCycle = 0;
    state.player.isMoving = false;
    state.player.nearbyStation = null;

    state.stripAngle = cfg.startAngle || 0;
    state.lastTickAngle = state.stripAngle;
    state.lastThermalSoundTime = 0;
    state.currentTemperature = phaseKey === "1-2" || phaseKey === "1-3"
      ? cfg.startTemp
      : phaseKey === "1-4"
        ? cfg.circuitA.startTemp
        : cfg.ambientTemp;
    state.wasInMatchRange = false;
    state.phase2Checks = 0;
    state.phase3Attempts = 0;

    const p4Cfg = PHASE_REGISTRY["1-4"];
    state.phase4 = {
      selectedCircuit: "A",
      tempA: p4Cfg.circuitA.startTemp,
      angleA: 0,
      wasReadyA: false,
      activatedA: false,
      tempB: p4Cfg.circuitB.startTemp,
      angleB: 0,
      wasReadyB: false,
      activatedB: false,
      relayOnline: false,
      liveScore: 0,
      attempts: 0,
      flashA: 0,
      flashB: 0
    };

    if (phaseKey.startsWith("5-")) {
      const stageCfg = PHASE_REGISTRY[phaseKey];
      state.phase5.circuits = stageCfg.circuits.map((circuit, index) => ({
        ...circuit,
        temperature: 25,
        active: false,
        index
      }));
      state.phase5.selectedCircuit = stageCfg.activationOrder?.[0] ?? 0;
      state.phase5.expectedCircuit = 0;
      state.phase5.playerX = 150;
      state.phase5.tokenX = 480;
      state.phase5.tokenDirection = 1;
      state.phase5.tokensCollected = 0;
      state.phase5.wind = 0;
      state.phase5.surgeTime = 0;
      state.phase5.surgeActive = false;
      state.phase5.surgeWarning = false;
      const initialSurgeWindows = stageCfg.surgeWindows || (stageCfg.surgeWindow ? [{
        startSeconds: stageCfg.surgeStartSeconds ?? 4.2,
        warningSeconds: stageCfg.surgeWarningSeconds || 0
      }] : []);
      state.phase5.surgeRemaining = initialSurgeWindows.length
        ? Math.max(0, initialSurgeWindows[0].startSeconds - (initialSurgeWindows[0].warningSeconds || 0))
        : 0;
      state.phase5.surgeProgress = 0;
      state.phase5.surgeWindowIndex = initialSurgeWindows.length ? 1 : 0;
      state.phase5.surgeWindowCount = initialSurgeWindows.length;
      state.phase5.playerInSafeZone = false;
      state.phase5.timeRemaining = stageCfg.timeLimit || 0;
      state.phase5.finalRelayOnline = false;
      state.phase5.liveScore = 0;
      if (phaseKey === "5-17") state.phase5.completedStages = [];
      state.currentTemperature = 25;
      state.stripAngle = 0;
    }

    state.circuitActivated = false;
    state.activationTimer = 0;
    state.incorrectFlashTimer = 0;
    state.alertMessage = "";
    state.alertType = "";
    state.alertTimeout = 0;
    state.interactToastTimer = 0;
    state.cameraShake = 0;

    state.tutorialIndex = 0;
    state.inspectedStations.clear();
    state.sparks = [];
    state.scoreBreakdown = { precision: 0, inspection: 0, time: 0, total: 0 };

    clearHeldKeys();
    dom.interactToast.classList.add("hidden");
    dom.alertBanner.classList.add("hidden");
    syncPhaseChrome();
  }

  // Updates page title, phase subtitle badge, telemetry view, and controls legend
  function syncPhaseChrome() {
    const cfg = PHASE_REGISTRY[state.activePhaseKey] || PHASE_REGISTRY["1-1"];
    const showProgress = state.activePhaseKey === "1-2" || state.activePhaseKey === "1-3";
    const isPhase4 = state.activePhaseKey === "1-4";
    const isPhase5 = state.activePhaseKey.startsWith("5-");

    document.title = `Conduit Bimetallic — Level ${cfg.level} · Phase ${cfg.phase}`;
    dom.hudPhaseSubtitle.textContent = cfg.subtitle || "";
    dom.hudPhaseSubtitle.classList.toggle("hidden", !cfg.subtitle);

    dom.hudSingleTelemetry.classList.toggle("hidden", isPhase4 || isPhase5);
    dom.hudPhase4Telemetry.classList.toggle("hidden", !isPhase4);
    dom.hudPhase5Telemetry.classList.toggle("hidden", !isPhase5);
    dom.hudProgressCard.classList.toggle("hidden", !showProgress);

    dom.controlsPhase1.classList.toggle("hidden", state.activePhaseKey !== "1-1");
    dom.controlsPhase2.classList.toggle("hidden", state.activePhaseKey !== "1-2");
    dom.controlsPhase3.classList.toggle("hidden", state.activePhaseKey !== "1-3");
    dom.controlsPhase4.classList.toggle("hidden", !isPhase4);
    dom.controlsPhase5.classList.toggle("hidden", !isPhase5);
  }

  function clearHeldKeys() {
    keys.left = false;
    keys.right = false;
    keys.bendCool = false;
    keys.bendHeat = false;
    keys.tempUp = false;
    keys.tempDown = false;
    keys.p4CoolA = false;
    keys.p4HeatA = false;
    keys.p4CoolB = false;
    keys.p4HeatB = false;
    keys.p5Cool = false;
    keys.p5Heat = false;
    keys.p5Left = false;
    keys.p5Right = false;
  }

  // Connects all HUD and menu overlay buttons to their respective actions
  function bindUIEvents() {
    dom.btnStartGame.addEventListener("click", () => {
      AudioEngine.click();
      startPhase("1-1");
    });

    dom.btnOpenLevelSelect.addEventListener("click", () => {
      AudioEngine.click();
      refreshLevelSelect();
      showStartMenuView("LEVELS");
    });

    dom.btnOpenCredits.addEventListener("click", () => {
      AudioEngine.click();
      showStartMenuView("CREDITS");
    });

    dom.btnLevelSelectBack.addEventListener("click", () => {
      AudioEngine.click();
      showStartMenuView("HOME");
    });

    dom.btnCreditsBack.addEventListener("click", () => {
      AudioEngine.click();
      showStartMenuView("HOME");
    });

    dom.btnBriefingStart.addEventListener("click", () => {
      AudioEngine.click();
      setOverlayState("PLAYING");
      canvas.focus({ preventScroll: true });
      lastTimestamp = performance.now();
      updateHUD();
    });

    dom.btnBriefingBack.addEventListener("click", () => {
      AudioEngine.click();
      returnToMainMenu();
      refreshLevelSelect();
      showStartMenuView("LEVELS");
    });

    dom.btnFailureRestart.addEventListener("click", () => {
      AudioEngine.click();
      restartGame();
    });

    dom.btnFailureMenu.addEventListener("click", () => {
      AudioEngine.click();
      returnToMainMenu();
    });

    dom.levelSelectGrid.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-stage-key]");
      if (!button || button.disabled) return;
      const cfg = PHASE_REGISTRY[button.dataset.stageKey];
      if (!cfg || !cfg.implemented || !cfg.unlocked) return;
      AudioEngine.click();
      startPhase(button.dataset.stageKey);
    });

    if (dom.btnTutorialClose) {
      dom.btnTutorialClose.addEventListener("click", () => {
        AudioEngine.click();
        if (dom.tutorialPanel) dom.tutorialPanel.classList.add("hidden");
      });
    }
    dom.btnTutorialNext.addEventListener("click", () => {
      AudioEngine.click();
      advanceTutorialMessage();
    });

    // Sound toggle buttons across HUD, Start, and Pause menus stay synchronized
    [dom.btnSoundHud, dom.btnSoundStart, dom.btnSoundPause].forEach((btn) => {
      btn.addEventListener("click", toggleSound);
    });

    // How to Play buttons remember which state opened the manual
    dom.btnHowToStart.addEventListener("click", () => openHowToPlay("START"));
    dom.btnHowToHud.addEventListener("click", () => openHowToPlay(state.mode));
    dom.btnHowToPause.addEventListener("click", () => openHowToPlay("PAUSED"));
    dom.btnCloseHowTo.addEventListener("click", closeHowToPlay);
    dom.btnHowToPrev.addEventListener("click", () => {
      if (state.howToPageIndex > 0) {
        AudioEngine.click();
        state.howToPageIndex -= 1;
        renderHowToPage();
      }
    });
    dom.btnHowToNext.addEventListener("click", () => {
      const pages = dom.howToGrid ? dom.howToGrid.querySelectorAll(".howto-block") : [];
      if (state.howToPageIndex < pages.length - 1) {
        AudioEngine.click();
        state.howToPageIndex += 1;
        renderHowToPage();
      } else {
        closeHowToPlay();
      }
    });

    dom.btnPauseHud.addEventListener("click", () => {
      AudioEngine.click();
      togglePause();
    });
    dom.btnResumeGame.addEventListener("click", () => {
      AudioEngine.click();
      resumeGame();
    });

    [dom.btnRestartHud, dom.btnRestartPause, dom.btnRestartComplete].forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioEngine.click();
        restartGame();
      });
    });

    [dom.btnMainMenuHud, dom.btnMainMenuPause, dom.btnMainMenuComplete, dom.btnMenuFromPhase5].forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioEngine.click();
        returnToMainMenu();
      });
    });

    dom.btnContinuePhase2.addEventListener("click", () => {
      AudioEngine.click();
      proceedToNextPhase();
    });

    dom.btnReplayFromPhase5.addEventListener("click", () => {
      AudioEngine.click();
      state.cumulativeScore = 0;
      state.phase5.completedStages = [];
      startPhase("5-17");
    });
  }

  function clearInputKeys() {
    for (const k of Object.keys(keys)) {
      keys[k] = false;
    }
  }

  // Handles keyboard inputs cleanly per active phase
  function bindKeyboardEvents() {
    window.addEventListener("blur", clearInputKeys);
    window.addEventListener("keydown", (event) => {
      const code = event.code;

      if (code === "Escape") {
        event.preventDefault();
        if (dom.overlayHowTo.classList.contains("active")) {
          closeHowToPlay();
        } else if (state.mode === "PLAYING" || state.mode === "PAUSED") {
          AudioEngine.click();
          togglePause();
        }
        return;
      }

      if (state.mode !== "PLAYING") return;

      // Phase 1 controls: LEFT/RIGHT move, A/D bend strip, E interact, SPACE latch
      if (state.activePhaseKey === "1-1") {
        if (code === "ArrowLeft") {
          event.preventDefault();
          keys.left = true;
        } else if (code === "ArrowRight") {
          event.preventDefault();
          keys.right = true;
        } else if (code === "KeyA") {
          keys.bendCool = true;
        } else if (code === "KeyD") {
          keys.bendHeat = true;
        } else if (code === "Space") {
          event.preventDefault();
          if (!event.repeat) attemptCircuitActivation();
        } else if (code === "KeyE") {
          if (!event.repeat) interactWithNearbyStation();
        }
        return;
      }

      // Phase 2 & Phase 3 shared temperature controls (UP/DOWN) + phase-specific SPACE
      if (state.activePhaseKey === "1-2" || state.activePhaseKey === "1-3") {
        if (code === "ArrowUp") {
          event.preventDefault();
          keys.tempUp = true;
        } else if (code === "ArrowDown") {
          event.preventDefault();
          keys.tempDown = true;
        } else if (code === "Space") {
          event.preventDefault();
          if (!event.repeat) {
            if (state.activePhaseKey === "1-2") {
              checkPhase2StripPosition();
            } else {
              attemptPhase3CircuitActivation();
            }
          }
        }
        return;
      }

      // Phase 4 controls: A/D Circuit A, LEFT/RIGHT Circuit B, TAB switch, SPACE activate
      if (state.activePhaseKey === "1-4") {
        if (code === "KeyA") {
          if (!event.repeat) adjustPhase4Temperature("A", -1);
          keys.p4CoolA = true;
        } else if (code === "KeyD") {
          if (!event.repeat) adjustPhase4Temperature("A", 1);
          keys.p4HeatA = true;
        } else if (code === "ArrowLeft") {
          event.preventDefault();
          if (!event.repeat) adjustPhase4Temperature("B", -1);
          keys.p4CoolB = true;
        } else if (code === "ArrowRight") {
          event.preventDefault();
          if (!event.repeat) adjustPhase4Temperature("B", 1);
          keys.p4HeatB = true;
        } else if (code === "Tab") {
          event.preventDefault();
          if (!event.repeat) switchPhase4Circuit();
        } else if (code === "Space") {
          event.preventDefault();
          if (!event.repeat) attemptPhase4Action();
        }
        return;
      }

      if (state.activePhaseKey.startsWith("5-")) {
        if (code === "ArrowLeft") {
          event.preventDefault();
          keys.p5Left = true;
        } else if (code === "ArrowRight") {
          event.preventDefault();
          keys.p5Right = true;
        } else if (code === "KeyA") {
          if (!event.repeat) adjustPhase5Temperature(-1);
          keys.p5Cool = true;
        } else if (code === "KeyD") {
          if (!event.repeat) adjustPhase5Temperature(1);
          keys.p5Heat = true;
        } else if (code === "Tab") {
          event.preventDefault();
          if (!event.repeat) selectNextPhase5Circuit();
        } else if (code === "Space") {
          event.preventDefault();
          if (!event.repeat) attemptPhase5Action();
        }
      }
    });

    window.addEventListener("keyup", (event) => {
      const code = event.code;
      if (code === "ArrowLeft") {
        keys.left = false;
        keys.p4CoolB = false;
      }
      if (code === "ArrowRight") {
        keys.right = false;
        keys.p4HeatB = false;
      }
      if (code === "KeyA") {
        keys.bendCool = false;
        keys.p4CoolA = false;
      }
      if (code === "KeyD") {
        keys.bendHeat = false;
        keys.p4HeatA = false;
      }
      if (code === "ArrowUp") keys.tempUp = false;
      if (code === "ArrowDown") keys.tempDown = false;
      if (code === "KeyA") keys.p5Cool = false;
      if (code === "KeyD") keys.p5Heat = false;
      if (code === "ArrowLeft") keys.p5Left = false;
      if (code === "ArrowRight") keys.p5Right = false;
    });

    // Clear held keys if window loses focus so motion never gets stuck
    window.addEventListener("blur", clearHeldKeys);
  }

  // --------------------------------------------------------------------------
  // 5. Menu State Transitions, Main Menu & Restart Functionality
  // --------------------------------------------------------------------------
  function setOverlayState(newMode) {
    state.mode = newMode;
    dom.appShell.classList.toggle("menu-active", newMode === "START");
    dom.overlayStart.classList.toggle("active", newMode === "START");
    dom.overlayStageBriefing.classList.toggle("active", newMode === "BRIEFING");
    dom.overlayStageFailure.classList.toggle("active", newMode === "FAILED");
    dom.overlayPause.classList.toggle("active", newMode === "PAUSED");
    dom.overlayComplete.classList.toggle("active", newMode === "COMPLETED");
    dom.overlayPhase5.classList.toggle("active", newMode === "PHASE5");
    dom.overlayHowTo.classList.remove("active");
  }

  function showStartMenuView(view) {
    dom.menuViewHome.classList.toggle("hidden", view !== "HOME");
    dom.menuViewLevelSelect.classList.toggle("hidden", view !== "LEVELS");
    dom.menuViewCredits.classList.toggle("hidden", view !== "CREDITS");
    if (view === "HOME") {
      dom.menuScoreReadout.textContent = `SCORE ${state.cumulativeScore}`;
    } else if (view === "LEVELS") {
      refreshLevelSelect();
    }
    const activeView = view === "LEVELS" ? dom.menuViewLevelSelect : view === "CREDITS" ? dom.menuViewCredits : dom.menuViewHome;
    const firstBtn = activeView?.querySelector("button:not(:disabled)");
    if (firstBtn && typeof firstBtn.focus === "function") {
      firstBtn.focus({ preventScroll: true });
    }
  }

  function refreshLevelSelect() {
    const fragment = document.createDocumentFragment();
    let availableCount = 0;
    let completedCount = 0;

    STAGE_SELECT_KEYS.forEach((phaseKey, index) => {
      const stageNumber = index + 1;
      const cfg = phaseKey ? PHASE_REGISTRY[phaseKey] : null;
      const implemented = Boolean(cfg?.implemented);
      const unlocked = implemented && cfg.unlocked;
      const completed = Boolean(state.completedStagesSet && state.completedStagesSet.has(stageNumber));
      if (unlocked) availableCount += 1;
      if (completed) completedCount += 1;

      const button = document.createElement("button");
      button.type = "button";
      button.className = `stage-select-entry${unlocked ? " stage-available" : " stage-locked"}${completed ? " stage-completed" : ""}`;
      button.disabled = !unlocked;
      if (phaseKey) button.dataset.stageKey = phaseKey;
      button.setAttribute("aria-label", `Stage ${stageNumber}: ${cfg?.name || "Not implemented"}, ${completed ? "completed" : unlocked ? "available" : "locked"}`);

      const number = document.createElement("span");
      number.className = "stage-entry-number";
      number.textContent = String(stageNumber).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "stage-entry-name";
      name.textContent = cfg?.name || "Not implemented";
      const status = document.createElement("span");
      status.className = "stage-entry-status";
      status.textContent = completed ? "COMPLETED" : unlocked ? "AVAILABLE" : implemented ? "LOCKED" : "UNAVAILABLE";

      button.append(number, name, status);
      fragment.appendChild(button);
    });

    dom.levelSelectGrid.replaceChildren(fragment);
    dom.menuProgressReadout.textContent = `${completedCount} / 20 COMPLETED · ${availableCount} UNLOCKED`;
  }

  // Starts the requested phase ("1-1", "1-2", "1-3", or "1-4") cleanly
  function startPhase(phaseKey) {
    clearTimeout(phase4CompletionTimer);
    phase4CompletionTimer = null;
    resetPhaseState(phaseKey);
    const cfg = PHASE_REGISTRY[phaseKey];
    const needsBriefing = cfg.stageNumber >= 5 && cfg.stageNumber <= 16;
    if (needsBriefing) {
      dom.stageBriefingEyebrow.textContent = `LEVEL ${cfg.level} · STAGE ${cfg.stageNumber}`;
      dom.stageBriefingTitle.textContent = cfg.name.toUpperCase();
      dom.stageBriefingObjective.textContent = cfg.objective;

      const briefingHints = [
        `<kbd>A</kbd>/<kbd>D</kbd> Tune selected strip`,
        `<kbd>SPACE</kbd> Activate in range`
      ];
      if (cfg.circuits && cfg.circuits.length > 1) {
        briefingHints.push(`<kbd>TAB</kbd> Select next strip`);
      }
      if (cfg.requiredTokens > 0) {
        briefingHints.push(`<kbd>←</kbd>/<kbd>→</kbd> Move &amp; collect ${cfg.requiredTokens} token${cfg.requiredTokens === 1 ? "" : "s"}`);
      }
      if (cfg.surgeWindow) {
        briefingHints.push(`Activate only during <strong>SAFE</strong> windows`);
      } else if (cfg.timeLimit) {
        briefingHints.push(`Finish within <strong>${cfg.timeLimit}s</strong> timer`);
      } else if (briefingHints.length < 4) {
        briefingHints.push(`<kbd>ESC</kbd> Pause / resume`);
      }
      if (dom.stageBriefingControls) {
        dom.stageBriefingControls.innerHTML = briefingHints.map((item) => `<span>${item}</span>`).join("");
      }
    }
    setOverlayState(needsBriefing ? "BRIEFING" : "PLAYING");
    canvas.focus({ preventScroll: true });
    updateHUD();
    updateTutorialDisplay();
    lastTimestamp = performance.now();
  }

  // Preserves startGame name for backward compatibility
  function startGame() {
    startPhase("1-1");
  }

  function returnToMainMenu() {
    const fallbackKey = state.activePhaseKey === "1-5" ? "1-1" : state.activePhaseKey;
    resetPhaseState(fallbackKey);
    setOverlayState("START");
    showStartMenuView("HOME");
    refreshLevelSelect();
    updateHUD();
    updateTutorialDisplay();
  }

  function togglePause() {
    if (state.mode === "PLAYING") {
      clearHeldKeys();
      setOverlayState("PAUSED");
    } else if (state.mode === "PAUSED") {
      resumeGame();
    }
  }

  function resumeGame() {
    clearHeldKeys();
    setOverlayState("PLAYING");
    lastTimestamp = performance.now();
  }

  function renderHowToPage() {
    const pages = dom.howToGrid ? Array.from(dom.howToGrid.querySelectorAll(".howto-block")) : [];
    const total = pages.length;
    if (total === 0) return;
    state.howToPageIndex = Math.max(0, Math.min(total - 1, state.howToPageIndex));
    pages.forEach((page, index) => {
      page.classList.toggle("active-page", index === state.howToPageIndex);
    });
    if (dom.howToPageIndicator) {
      dom.howToPageIndicator.textContent = `${state.howToPageIndex + 1} / ${total}`;
    }
    if (dom.btnHowToPrev) {
      dom.btnHowToPrev.disabled = state.howToPageIndex === 0;
    }
    if (dom.btnHowToNext) {
      dom.btnHowToNext.textContent = state.howToPageIndex === total - 1 ? "Finish" : "Next";
    }
  }

  function openHowToPlay(returnMode) {
    AudioEngine.click();
    clearHeldKeys();
    if (dom.tutorialPanel) dom.tutorialPanel.classList.remove("hidden");
    state.previousModeBeforeHowTo = returnMode;
    state.howToPageIndex = 0;
    renderHowToPage();
    if (state.mode === "PLAYING") {
      state.mode = "PAUSED";
    }
    dom.overlayStart.classList.remove("active");
    dom.overlayStageBriefing.classList.remove("active");
    dom.overlayStageFailure.classList.remove("active");
    dom.overlayPause.classList.remove("active");
    dom.overlayComplete.classList.remove("active");
    dom.overlayPhase5.classList.remove("active");
    dom.overlayHowTo.classList.add("active");
  }

  function closeHowToPlay() {
    AudioEngine.click();
    dom.overlayHowTo.classList.remove("active");
    if (!state.previousModeBeforeHowTo || state.previousModeBeforeHowTo === "START") {
      returnToMainMenu();
    } else {
      setOverlayState(state.previousModeBeforeHowTo);
    }
    lastTimestamp = performance.now();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    const label = state.soundEnabled ? "Sound: ON" : "Sound: OFF";
    dom.btnSoundHud.textContent = label;
    dom.btnSoundStart.textContent = label;
    dom.btnSoundPause.textContent = label;
    if (state.soundEnabled) AudioEngine.click();
  }

  // Restarts the currently active phase (Phase 1, Phase 2, or Phase 3) only
  function restartGame() {
    const targetPhase = PHASE_REGISTRY[state.activePhaseKey]?.implemented
      ? state.activePhaseKey
      : "1-1";
    startPhase(targetPhase);
  }

  // --------------------------------------------------------------------------
  // 6. Phase 1 & Phase 2 Gameplay Mechanics
  // --------------------------------------------------------------------------

  // Moves the substation technician horizontally using LEFT / RIGHT arrow keys (Phase 1)
  function updatePlayerMovement(dt) {
    const p = state.player;
    let direction = 0;
    if (keys.left) direction -= 1;
    if (keys.right) direction += 1;

    if (direction !== 0) {
      p.facing = direction;
      p.vx = direction * p.speed;
      p.isMoving = true;
      p.walkCycle += dt * 11;
    } else {
      // Smooth deceleration when keys are released
      p.vx *= Math.pow(0.001, dt);
      if (Math.abs(p.vx) < 4) p.vx = 0;
      p.isMoving = false;
    }

    p.x += p.vx * dt;
    const minX = GAME_META.wallThickness + 20;
    const maxX = GAME_META.canvasWidth - GAME_META.wallThickness - 20;
    p.x = Math.max(minX, Math.min(maxX, p.x));
  }

  // Phase 1: Bends the bimetallic strip angle directly using A (cool) and D (heat)
  function updateBimetallicStrip(dt) {
    const cfg = PHASE_REGISTRY[state.activePhaseKey];
    let delta = 0;
    if (keys.bendCool) delta -= 1;
    if (keys.bendHeat) delta += 1;

    if (delta !== 0) {
      state.stripAngle += delta * state.stripAngularSpeed * dt;
      state.stripAngle = Math.max(cfg.minAngle, Math.min(cfg.maxAngle, state.stripAngle));

      // Emit subtle mechanical click sound and thermal spark every 3 degrees of bend
      if (Math.abs(state.stripAngle - state.lastTickAngle) >= 3) {
        state.lastTickAngle = state.stripAngle;
        AudioEngine.stripTick(state.stripAngle);
        spawnSparks(592, GAME_META.floorY - 122, 3, "#ff9a3c");
      }
    }
  }

  // Phase 1: Simulates thermal transfer from the plasma conduit based on strip angle
  function simulateTemperature(dt) {
    const cfg = PHASE_REGISTRY[state.activePhaseKey];

    // At 0° -> 24°C, at ~36.4° -> 75°C, at 60° -> 108°C, at -15° -> 14°C.
    const angleRatio = Math.max(0, Math.min(1, (state.stripAngle - cfg.minAngle) / (cfg.maxAngle - cfg.minAngle)));
    const minCoolingTemp = 14;
    const baseEquilibrium = minCoolingTemp + angleRatio * (cfg.maxTemp - minCoolingTemp);

    // Subtle plasma harmonic oscillation (+/- 0.25°C) makes the gauge feel alive
    const harmonicRipple = Math.sin(state.elapsedTime * 2.2) * 0.25;
    const equilibriumTemp = baseEquilibrium + harmonicRipple;

    // Thermal inertia: heats slightly faster than it radiates away
    const rate = equilibriumTemp > state.currentTemperature ? 2.1 : 1.65;
    state.currentTemperature += (equilibriumTemp - state.currentTemperature) * Math.min(1, rate * dt);
    state.currentTemperature = Math.max(minCoolingTemp, Math.min(cfg.maxTemp, state.currentTemperature));

    const inMatchRange = isTemperatureMatched();
    if (inMatchRange && !state.wasInMatchRange) {
      AudioEngine.matchLock();
      showAlert("TEMPERATURE MATCHED", "match", 2.2);
    }
    state.wasInMatchRange = inMatchRange;
  }

  // Shared smooth thermal control & gradual bimetallic bending for Phases 2 & 3
  function updateThermalControlAndStrip(dt, cfg) {
    let tempDelta = 0;
    if (keys.tempUp) tempDelta += 1;
    if (keys.tempDown) tempDelta -= 1;

    if (tempDelta !== 0) {
      state.currentTemperature += tempDelta * cfg.tempAdjustSpeed * dt;
      state.currentTemperature = Math.max(cfg.minTemp, Math.min(cfg.maxTemp, state.currentTemperature));

      // Throttle heating/cooling audio cues to keep feedback pleasant while holding keys
      if (state.elapsedTime - state.lastThermalSoundTime >= 0.14) {
        state.lastThermalSoundTime = state.elapsedTime;
        if (tempDelta > 0) {
          AudioEngine.heatTick(state.currentTemperature);
        } else {
          AudioEngine.coolTick(state.currentTemperature);
        }
      }

      // Emit heating or cooling thermal particles around the central strip
      if (Math.random() < dt * 15) {
        const particleColor = tempDelta > 0 ? "#ff9a3c" : "#00e5ff";
        const spawnX = tempDelta > 0 ? 635 : 565;
        spawnSparks(spawnX, GAME_META.floorY - 125, 1, particleColor);
      }
    }

    // Physical bimetallic deflection: higher temp bends right (+), lower temp bends left (-)
    const targetStripAngle = (state.currentTemperature - cfg.neutralTemp) * cfg.anglePerDegC;
    const clampedTargetAngle = Math.max(cfg.minAngle, Math.min(cfg.maxAngle, targetStripAngle));

    // Smooth gradual easing prevents sudden jumps in bending motion
    state.stripAngle += (clampedTargetAngle - state.stripAngle) * Math.min(1, 5.2 * dt);

    if (Math.abs(state.stripAngle - state.lastTickAngle) >= 2.5) {
      state.lastTickAngle = state.stripAngle;
      AudioEngine.stripTick(state.stripAngle);
    }
  }

  // Phase 2: Player controls temperature directly (UP/DOWN); strip bends gradually
  function updatePhase2ThermalBending(dt) {
    const cfg = PHASE_REGISTRY["1-2"];
    updateThermalControlAndStrip(dt, cfg);
    state.stripAngle = Math.max(cfg.minAngle, Math.min(cfg.maxAngle, state.stripAngle));

    const aligned = isPhase2AngleMatched();
    if (aligned && !state.wasInMatchRange) {
      AudioEngine.matchLock();
      showAlert("TARGET RANGE REACHED — PRESS SPACE", "match", 2.0);
    }
    state.wasInMatchRange = aligned;
  }

  // Phase 3: Heat Threshold Challenge (target 100°C, valid range 98°C–102°C)
  function updatePhase3HeatThreshold(dt) {
    const cfg = PHASE_REGISTRY["1-3"];
    updateThermalControlAndStrip(dt, cfg);
    state.stripAngle = Math.max(cfg.minAngle, Math.min(cfg.maxAngle, state.stripAngle));

    const matched = isPhase3ThresholdMatched();
    if (matched && !state.wasInMatchRange) {
      AudioEngine.matchLock();
      showAlert("THRESHOLD REACHED (98–102°C) — PRESS SPACE", "match", 2.4);
    } else if (state.currentTemperature > cfg.matchMaxTemp && Math.random() < dt * 6) {
      // Visual overheat embers when exceeding 102°C
      spawnSparks(600 + (Math.random() - 0.5) * 34, GAME_META.floorY - 95, 1, "#ff3b5c");
    }
    if (state.currentTemperature > cfg.matchMaxTemp + 15 && state.alertTimer <= 0) {
      showAlert("OVERHEATING — COOL DOWN BELOW 102°C", "error", 1.6);
    }
    state.wasInMatchRange = matched;
  }

  function isTemperatureMatched() {
    const cfg = PHASE_REGISTRY["1-1"];
    return (
      state.currentTemperature >= cfg.matchMinTemp &&
      state.currentTemperature <= cfg.matchMaxTemp
    );
  }

  function isPhase2AngleMatched() {
    const cfg = PHASE_REGISTRY["1-2"];
    return (
      state.stripAngle >= cfg.matchMinAngle &&
      state.stripAngle <= cfg.matchMaxAngle
    );
  }

  function isPhase3ThresholdMatched() {
    const cfg = PHASE_REGISTRY["1-3"];
    return (
      state.currentTemperature >= cfg.matchMinTemp &&
      state.currentTemperature <= cfg.matchMaxTemp
    );
  }

  // Computes 0–100% calibration progress for Phase 2 HUD progress bar
  function getPhase2ProgressPercent() {
    const cfg = PHASE_REGISTRY["1-2"];
    if (isPhase2AngleMatched()) return 100;
    const maxSpan = 45;
    const dist = Math.abs(state.stripAngle - cfg.targetAngle);
    return Math.round(Math.max(0, Math.min(99, (1 - dist / maxSpan) * 100)));
  }

  // Computes 0–100% thermal threshold progress for Phase 3 HUD progress bar
  function getPhase3ProgressPercent() {
    const cfg = PHASE_REGISTRY["1-3"];
    if (isPhase3ThresholdMatched()) return 100;
    const maxSpan = cfg.targetTemp - cfg.startTemp;
    const dist = Math.abs(state.currentTemperature - cfg.targetTemp);
    return Math.round(Math.max(0, Math.min(99, (1 - dist / maxSpan) * 100)));
  }

  function isPhase4ReadyA() {
    const c = PHASE_REGISTRY["1-4"].circuitA;
    return state.phase4.tempA >= c.matchMinTemp && state.phase4.tempA <= c.matchMaxTemp;
  }

  function isPhase4ReadyB() {
    const c = PHASE_REGISTRY["1-4"].circuitB;
    return state.phase4.tempB >= c.matchMinTemp && state.phase4.tempB <= c.matchMaxTemp;
  }

  function adjustPhase4Temperature(circuit, direction) {
    const p4 = state.phase4;
    if (p4.selectedCircuit !== circuit) return;
    if (circuit === "B" && !p4.activatedA) return;
    if ((circuit === "A" && p4.activatedA) || (circuit === "B" && p4.activatedB)) return;

    const cfg = PHASE_REGISTRY["1-4"][circuit === "A" ? "circuitA" : "circuitB"];
    const tempKey = circuit === "A" ? "tempA" : "tempB";
    p4[tempKey] = Math.max(cfg.minTemp, Math.min(cfg.maxTemp, p4[tempKey] + direction));
    updateHUD();
  }

  function stepPhase4Strip(temp, angle, delta, chCfg, sparkX, sparkColor, dt) {
    let nextTemp = temp;
    if (delta !== 0) {
      nextTemp = Math.max(chCfg.minTemp, Math.min(chCfg.maxTemp, temp + delta * chCfg.tempAdjustSpeed * dt));
      if (state.elapsedTime - state.lastThermalSoundTime >= 0.14) {
        state.lastThermalSoundTime = state.elapsedTime;
        if (delta > 0) AudioEngine.heatTick(nextTemp);
        else AudioEngine.coolTick(nextTemp);
      }
      if (Math.random() < dt * 13) {
        spawnSparks(sparkX, GAME_META.floorY - 120, 1, delta > 0 ? sparkColor : "#ffffff");
      }
    }

    const desiredAngle = (nextTemp - chCfg.neutralTemp) * chCfg.anglePerDegC;
    return { temp: nextTemp, angle: angle + (desiredAngle - angle) * Math.min(1, 5.2 * dt) };
  }

  function updatePhase4Circuits(dt) {
    const cfg = PHASE_REGISTRY["1-4"];
    const p4 = state.phase4;
    const deltaA = p4.activatedA || p4.selectedCircuit !== "A"
      ? 0
      : (keys.p4HeatA ? 1 : 0) - (keys.p4CoolA ? 1 : 0);
    const resA = stepPhase4Strip(p4.tempA, p4.angleA, deltaA, cfg.circuitA, 250, "#00e5ff", dt);
    p4.tempA = resA.temp;
    p4.angleA = resA.angle;

    const deltaB = !p4.activatedA || p4.activatedB || p4.selectedCircuit !== "B"
      ? 0
      : (keys.p4HeatB ? 1 : 0) - (keys.p4CoolB ? 1 : 0);
    const resB = stepPhase4Strip(p4.tempB, p4.angleB, deltaB, cfg.circuitB, 950, "#ff7b00", dt);
    p4.tempB = resB.temp;
    p4.angleB = resB.angle;

    p4.flashA = Math.max(0, p4.flashA - dt);
    p4.flashB = Math.max(0, p4.flashB - dt);

    const readyA = isPhase4ReadyA();
    if (readyA && !p4.wasReadyA && !p4.activatedA) {
      AudioEngine.matchLock();
      showAlert("CIRCUIT A READY", "match", 2.0);
    }
    p4.wasReadyA = readyA;

    const readyB = isPhase4ReadyB();
    if (readyB && !p4.wasReadyB && p4.activatedA && !p4.activatedB) {
      AudioEngine.matchLock();
      showAlert("CIRCUIT B READY", "match", 2.0);
    }
    p4.wasReadyB = readyB;
  }

  function switchPhase4Circuit() {
    const p4 = state.phase4;
    if (!p4.activatedA) {
      showAlert("CIRCUIT B LOCKED — ACTIVATE CIRCUIT A FIRST", "error", 2.0);
      updateHUD();
      return;
    }
    p4.selectedCircuit = p4.selectedCircuit === "A" ? "B" : "A";
    AudioEngine.click();
    showAlert(`SELECTED: CIRCUIT ${p4.selectedCircuit}`, "match", 1.2);
    updateHUD();
  }

  function attemptPhase4Action() {
    if (state.mode !== "PLAYING" || state.circuitActivated) return;

    const cfg = PHASE_REGISTRY["1-4"];
    const p4 = state.phase4;
    p4.attempts += 1;

    if (p4.activatedA && p4.activatedB && !p4.relayOnline) {
      p4.relayOnline = true;
      p4.liveScore += 600;
      state.circuitActivated = true;
      state.mode = "ACTIVATING";
      state.activationTimer = 0;
      state.cameraShake = 9;
      AudioEngine.circuitActivate();
      showAlert("MAIN RELAY ONLINE", "match", 3.0);
      spawnSparks(600, 200, 36, "#00ff88");
      spawnSparks(415, 360, 18, "#00e5ff");
      spawnSparks(785, 360, 18, "#ff7b00");
      updateHUD();
      phase4CompletionTimer = setTimeout(() => {
        phase4CompletionTimer = null;
        if (state.mode === "ACTIVATING" && state.activePhaseKey === "1-4") {
          completePhase();
        }
      }, 1800);
      return;
    }

    if (!p4.activatedA) {
      if (p4.selectedCircuit !== "A") {
        showAlert("SELECT CIRCUIT A FIRST", "error", 2.0);
      } else if (isPhase4ReadyA()) {
        p4.activatedA = true;
        p4.selectedCircuit = "B";
        p4.liveScore += Math.round(500 - Math.abs(p4.tempA - cfg.circuitA.targetTemp) * 40);
        state.cameraShake = 5;
        AudioEngine.circuitActivate();
        showAlert("CIRCUIT A ACTIVATED", "match", 2.6);
        spawnSparks(415, 365, 28, "#00e5ff");
        spawnSparks(250, 360, 16, "#00e5ff");
      } else {
        p4.flashA = 1.2;
        state.cameraShake = 3;
        AudioEngine.errorBuzz();
        const message = p4.tempA < cfg.circuitA.matchMinTemp ? "TEMPERATURE TOO LOW" : "TEMPERATURE TOO HIGH";
        showAlert(`${message} (CIRCUIT A)`, "error", 2.0);
        spawnSparks(415, 365, 10, "#ff3b5c");
      }
      updateHUD();
      return;
    }

    if (!p4.activatedB) {
      if (p4.selectedCircuit !== "B") {
        p4.flashB = 1.2;
        AudioEngine.errorBuzz();
        showAlert("PRESS TAB TO SELECT CIRCUIT B", "error", 2.0);
      } else if (isPhase4ReadyB()) {
        p4.activatedB = true;
        p4.liveScore += Math.round(600 - Math.abs(p4.tempB - cfg.circuitB.targetTemp) * 40);
        state.cameraShake = 5;
        AudioEngine.circuitActivate();
        showAlert("CIRCUIT B ACTIVATED — PRESS SPACE FOR MAIN RELAY", "match", 3.0);
        spawnSparks(785, 365, 28, "#ff7b00");
        spawnSparks(950, 360, 16, "#ffd500");
      } else {
        p4.flashB = 1.2;
        state.cameraShake = 3;
        AudioEngine.errorBuzz();
        const message = p4.tempB < cfg.circuitB.matchMinTemp ? "TEMPERATURE TOO LOW" : "TEMPERATURE TOO HIGH";
        showAlert(`${message} (CIRCUIT B)`, "error", 2.0);
        spawnSparks(785, 365, 10, "#ff3b5c");
      }
      updateHUD();
    }
  }

  function adjustPhase5Temperature(direction) {
    const p5 = state.phase5;
    const circuit = p5.circuits[p5.selectedCircuit];
    if (!circuit || circuit.active || p5.finalRelayOnline) return;
    circuit.temperature = Math.max(circuit.minTemp, Math.min(circuit.maxTemp, circuit.temperature + direction));
    updateHUD();
  }

  function selectNextPhase5Circuit() {
    const p5 = state.phase5;
    if (p5.finalRelayOnline) return;
    p5.selectedCircuit = (p5.selectedCircuit + 1) % p5.circuits.length;
    AudioEngine.click();
    updateHUD();
  }

  function getPhase5ActivationOrder(cfg) {
    return cfg.activationOrder || cfg.circuits.map((_, index) => index);
  }

  function getPhase5ExpectedCircuitIndex(cfg, p5 = state.phase5) {
    const order = getPhase5ActivationOrder(cfg);
    if (!Array.isArray(order) || p5.expectedCircuit < 0 || p5.expectedCircuit >= order.length) {
      return undefined;
    }
    return order[p5.expectedCircuit];
  }

  function updatePhase5Stage(dt) {
    const cfg = PHASE_REGISTRY[state.activePhaseKey];
    const p5 = state.phase5;
    if (cfg.timeLimit) {
      p5.timeRemaining = Math.max(0, cfg.timeLimit - state.phaseTime);
      if (p5.timeRemaining <= 0) {
        clearHeldKeys();
        dom.stageFailureTitle.textContent = "TIME EXPIRED";
        dom.stageFailureMessage.textContent = `Stage ${cfg.stageNumber} ran out of time. Restart the stage to try again.`;
        setOverlayState("FAILED");
        return;
      }
    }
    const circuit = p5.circuits[p5.selectedCircuit];
    const windPhase = state.elapsedTime * 1.15;
    p5.wind = Math.sin(windPhase) * cfg.windStrength;

    let move = (keys.p5Right ? 1 : 0) - (keys.p5Left ? 1 : 0);
    const safeZones = cfg.safeZones || [];
    p5.playerInSafeZone = safeZones.some((zone) => p5.playerX >= zone.min && p5.playerX <= zone.max);
    const moveSpeed = p5.playerInSafeZone ? 330 : Math.max(220, 330 - Math.abs(p5.wind) * 1.1);
    p5.playerX = Math.max(75, Math.min(GAME_META.canvasWidth - 75, p5.playerX + move * moveSpeed * dt));
    p5.playerInSafeZone = safeZones.some((zone) => p5.playerX >= zone.min && p5.playerX <= zone.max);

    if (cfg.windStrength > 0 && cfg.requiredTokens > 0) {
      const direction = p5.tokenDirection;
      p5.tokenX += (direction * (54 + p5.wind) + p5.wind * 0.25) * dt;
      if (p5.tokenX < 110 || p5.tokenX > GAME_META.canvasWidth - 110) {
        p5.tokenDirection *= -1;
        p5.tokenX = Math.max(110, Math.min(GAME_META.canvasWidth - 110, p5.tokenX));
      }
    } else if (cfg.requiredTokens > 0) {
      p5.tokenX += p5.tokenDirection * 62 * dt;
      if (p5.tokenX < 110 || p5.tokenX > GAME_META.canvasWidth - 110) {
        p5.tokenDirection *= -1;
        p5.tokenX = Math.max(110, Math.min(GAME_META.canvasWidth - 110, p5.tokenX));
      }
    }

    if (p5.tokensCollected < cfg.requiredTokens && Math.abs(p5.playerX - p5.tokenX) < 42) {
      p5.tokensCollected += 1;
      p5.liveScore += cfg.tokenScore || 0;
      let nextTokenX = 180 + ((p5.tokensCollected * 267) % 830);
      if (Math.abs(nextTokenX - p5.playerX) < 120) {
        nextTokenX = nextTokenX < 600 ? nextTokenX + 320 : nextTokenX - 320;
      }
      p5.tokenX = nextTokenX;
      p5.tokenDirection = p5.tokensCollected % 2 === 0 ? -1 : 1;
      AudioEngine.matchLock();
      showAlert(`ENERGY TOKEN ${p5.tokensCollected} / ${cfg.requiredTokens}`, "match", 1.4);
      spawnSparks(p5.playerX, GAME_META.floorY - 70, 14, "#ffd500");
    }

    if (circuit && !circuit.active) {
      const delta = (keys.p5Heat ? 1 : 0) - (keys.p5Cool ? 1 : 0);
      if (delta !== 0) {
        circuit.temperature = Math.max(circuit.minTemp, Math.min(circuit.maxTemp, circuit.temperature + delta * 22 * dt));
        if (state.elapsedTime - state.lastThermalSoundTime >= 0.14) {
          state.lastThermalSoundTime = state.elapsedTime;
          if (delta > 0) AudioEngine.heatTick(circuit.temperature);
          else AudioEngine.coolTick(circuit.temperature);
        }
      }
      const targetAngle = (circuit.temperature - 25) * 0.42;
      circuit.angle = (circuit.angle || 0) + (targetAngle - (circuit.angle || 0)) * Math.min(1, dt * 5);
    }

    p5.surgeTime += dt;
    const previousSurgeActive = p5.surgeActive;
    const previousSurgeWarning = p5.surgeWarning;
    const surgeCycleSeconds = cfg.surgeCycleSeconds || 7;
    const surgeCycle = p5.surgeTime % surgeCycleSeconds;
    const surgeWindows = cfg.surgeWindows || (cfg.surgeWindow ? [{
      startSeconds: cfg.surgeStartSeconds ?? 4.2,
      warningSeconds: cfg.surgeWarningSeconds || 0,
      durationSeconds: cfg.surgeDurationSeconds || 1.5
    }] : []);
    const windowRanges = surgeWindows.map((window, index) => ({
      index: index + 1,
      warningStart: Math.max(0, window.startSeconds - window.warningSeconds),
      start: window.startSeconds,
      end: Math.min(surgeCycleSeconds, window.startSeconds + window.durationSeconds),
      warningSeconds: window.warningSeconds,
      durationSeconds: window.durationSeconds
    }));
    const warningWindow = windowRanges.find((window) => surgeCycle >= window.warningStart && surgeCycle < window.start);
    const activeWindow = windowRanges.find((window) => surgeCycle >= window.start && surgeCycle < window.end);
    p5.surgeWarning = Boolean(cfg.surgeWindow && warningWindow);
    p5.surgeActive = Boolean(cfg.surgeWindow && activeWindow);
    p5.surgeWindowIndex = (activeWindow || warningWindow)?.index || 0;
    p5.surgeWindowCount = windowRanges.length;

    if (!cfg.surgeWindow || windowRanges.length === 0) {
      p5.surgeRemaining = 0;
      p5.surgeProgress = 0;
    } else if (warningWindow) {
      p5.surgeRemaining = warningWindow.start - surgeCycle;
      p5.surgeProgress = 1 - p5.surgeRemaining / Math.max(0.1, warningWindow.warningSeconds);
    } else if (activeWindow) {
      p5.surgeRemaining = activeWindow.end - surgeCycle;
      p5.surgeProgress = 1 - p5.surgeRemaining / Math.max(0.1, activeWindow.durationSeconds);
    } else {
      const nextWarningStarts = windowRanges.map((window) => window.warningStart);
      const nextWarningIndex = nextWarningStarts.findIndex((start) => start > surgeCycle);
      const nextWarning = nextWarningIndex < 0 ? nextWarningStarts[0] + surgeCycleSeconds : nextWarningStarts[nextWarningIndex];
      const previousWindow = [...windowRanges].reverse().find((window) => window.end <= surgeCycle);
      const previousEnd = previousWindow ? previousWindow.end : windowRanges[windowRanges.length - 1].end - surgeCycleSeconds;
      const safeDuration = nextWarning - previousEnd;
      p5.surgeWindowIndex = nextWarningIndex < 0 ? windowRanges[0].index : windowRanges[nextWarningIndex].index;
      p5.surgeRemaining = nextWarning - surgeCycle;
      p5.surgeProgress = 1 - p5.surgeRemaining / Math.max(0.1, safeDuration);
    }
    p5.surgeRemaining = Math.max(0, p5.surgeRemaining);
    p5.surgeProgress = Math.max(0, Math.min(1, p5.surgeProgress));

    if (p5.surgeWarning && !previousSurgeWarning) {
      showAlert(`ELECTRICAL SURGE ${p5.surgeWindowIndex} WARNING — WAIT FOR SAFE WINDOW`, "error", 1.8);
    } else if (p5.surgeActive && !previousSurgeActive) {
      AudioEngine.errorBuzz();
      showAlert(`SURGE ${p5.surgeWindowIndex} ACTIVE — CIRCUITS LOCKED`, "error", 1.4);
    } else if (!p5.surgeActive && previousSurgeActive) {
      showAlert("SAFE WINDOW — CIRCUITS AVAILABLE", "match", 1.2);
    }
  }

  function attemptPhase5Action() {
    if (state.mode !== "PLAYING" || state.circuitActivated) return;
    const cfg = PHASE_REGISTRY[state.activePhaseKey];
    const p5 = state.phase5;

    if (p5.tokensCollected < cfg.requiredTokens) {
      AudioEngine.errorBuzz();
      showAlert(`COLLECT ENERGY TOKENS (${p5.tokensCollected}/${cfg.requiredTokens})`, "error", 1.8);
      return;
    }

    if (cfg.requiresFinalRelay && p5.expectedCircuit >= p5.circuits.length) {
      if (p5.surgeWarning || p5.surgeActive) {
        AudioEngine.errorBuzz();
        showAlert(p5.surgeActive ? "SURGE ACTIVE — WAIT FOR SAFE WINDOW" : "SURGE WARNING — WAIT FOR SAFE WINDOW", "error", 1.8);
        return;
      }
      p5.finalRelayOnline = true;
      state.circuitActivated = true;
      p5.liveScore = (p5.liveScore || 0) + 1500;
      AudioEngine.circuitActivate();
      showAlert("FINAL RELAY ONLINE — G1715 COMPLETE", "match", 3.0);
      spawnSparks(600, 285, 60, "#00ff88");
      beginPhase5Completion();
      return;
    }

    const expectedCircuitIndex = getPhase5ExpectedCircuitIndex(cfg, p5);
    if (p5.selectedCircuit !== expectedCircuitIndex) {
      AudioEngine.errorBuzz();
      showAlert(`SEQUENCE ERROR — ACTIVATE ${p5.circuits[expectedCircuitIndex].name} NEXT`, "error", 2.0);
      return;
    }

    const circuit = p5.circuits[expectedCircuitIndex];
    if (!circuit || circuit.active) return;
    if (cfg.surgeWindow && (p5.surgeWarning || p5.surgeActive)) {
      AudioEngine.errorBuzz();
      showAlert(p5.surgeActive ? "SURGE ACTIVE — WAIT FOR SAFE WINDOW" : "SURGE WARNING — WAIT FOR SAFE WINDOW", "error", 1.8);
      return;
    }
    if (circuit.temperature < circuit.matchMinTemp || circuit.temperature > circuit.matchMaxTemp) {
      AudioEngine.errorBuzz();
      const warning = circuit.temperature < circuit.matchMinTemp ? "TEMPERATURE TOO LOW" : "TEMPERATURE TOO HIGH";
      showAlert(`${warning} — ${circuit.matchMinTemp}°C–${circuit.matchMaxTemp}°C`, "error", 2.0);
      return;
    }

    circuit.active = true;
    p5.expectedCircuit += 1;
    p5.liveScore = (p5.liveScore || 0) + Math.round(500 - Math.abs(circuit.temperature - circuit.targetTemp) * 35);
    const nextCircuitIndex = getPhase5ExpectedCircuitIndex(cfg, p5);
    p5.selectedCircuit = nextCircuitIndex === undefined ? p5.circuits.length - 1 : nextCircuitIndex;
    AudioEngine.circuitActivate();
    showAlert(`${circuit.name} ACTIVATED`, "match", 1.8);
    const busCount = p5.circuits.length;
    const busPositions = busCount === 1 ? [600] : busCount === 2 ? [350, 850] : [230, 600, 970];
    const sparkX = busPositions[circuit.index] ?? 600;
    spawnSparks(sparkX, 315, 24, circuit.index % 2 ? "#ff7b00" : "#00e5ff");
    updateHUD();

    if (p5.expectedCircuit === p5.circuits.length && !cfg.requiresFinalRelay) {
      beginPhase5Completion();
    } else if (p5.expectedCircuit === p5.circuits.length) {
      showAlert("ALL BUSES ONLINE — ENGAGE FINAL RELAY WITH SPACE", "match", 3.0);
    }
  }

  function beginPhase5Completion() {
    state.mode = "ACTIVATING";
    state.activationTimer = 0;
    state.cameraShake = 8;
    if (phase4CompletionTimer) clearTimeout(phase4CompletionTimer);
    phase4CompletionTimer = setTimeout(() => {
      phase4CompletionTimer = null;
      if (state.mode === "ACTIVATING" && state.activePhaseKey.startsWith("5-")) completePhase();
    }, 1800);
  }

  // Phase 1 SPACE action: attempts to engage the circuit latch
  function attemptCircuitActivation() {
    if (state.circuitActivated || state.mode !== "PLAYING") return;

    if (isTemperatureMatched()) {
      state.circuitActivated = true;
      state.mode = "ACTIVATING";
      state.activationTimer = 0;
      state.cameraShake = 8;
      AudioEngine.circuitActivate();
      showAlert("TEMPERATURE MATCHED — CIRCUIT ACTIVATED", "match", 3.0);
      spawnSparks(950, GAME_META.floorY - 115, 28, "#00ff88");
      spawnSparks(590, GAME_META.floorY - 120, 16, "#00e5ff");
    } else {
      const cfg = PHASE_REGISTRY["1-1"];
      const hint = state.currentTemperature < cfg.matchMinTemp
        ? "TOO COLD — HEAT STRIP HIGHER"
        : "TOO HOT — COOL STRIP LOWER";
      state.incorrectFlashTimer = 1.4;
      state.cameraShake = 4;
      AudioEngine.errorBuzz();
      showAlert(hint, "error", 2.0);
      spawnSparks(950, GAME_META.floorY - 115, 12, "#ff3b5c");
    }
    updateHUD();
  }

  // Phase 2 SPACE action: checks whether the bent strip matches the target position
  function checkPhase2StripPosition() {
    if (state.circuitActivated || state.mode !== "PLAYING") return;

    const cfg = PHASE_REGISTRY["1-2"];
    state.phase2Checks += 1;

    if (isPhase2AngleMatched()) {
      state.circuitActivated = true;
      state.mode = "ACTIVATING";
      state.activationTimer = 0;
      state.cameraShake = 6;
      AudioEngine.circuitActivate();
      showAlert("SUCCESS", "match", 3.0);

      // Celebration sparks around the aligned central bimetallic strip tip
      const tip = getPhase2StripTip(600, GAME_META.floorY - 48, state.stripAngle);
      spawnSparks(tip.x, tip.y, 32, "#00ff88");
      spawnSparks(600, GAME_META.floorY - 110, 14, "#ffd500");
    } else {
      state.incorrectFlashTimer = 1.3;
      state.cameraShake = 3;
      AudioEngine.errorBuzz();

      const hint =
        state.stripAngle < cfg.matchMinAngle
          ? "NOT ALIGNED — INCREASE TEMP (↑)"
          : "OVERSHOT TARGET — DECREASE TEMP (↓)";
      showAlert(hint, "error", 2.2);
      spawnSparks(600, GAME_META.floorY - 130, 10, "#ff3b5c");
    }
    updateHUD();
  }

  // --------------------------------------------------------------------------
  // PHASE 4: DUAL-CIRCUIT SUBSTATION SCENE
  // --------------------------------------------------------------------------
  function drawPhase4Scene(W, H) {
    const p4 = state.phase4;
    const cfg = PHASE_REGISTRY["1-4"];

    drawSubstationBackground(W, H);
    drawMetalWallsAndFloor(W, H);

    const baseY = GAME_META.floorY - 66;
    const stripLength = 150;

    const readyA = isPhase4ReadyA();
    const readyB = isPhase4ReadyB();

    const activeA = p4.activatedA;
    const activeB = p4.activatedB;
    const relayActive = p4.relayOnline;

    // Draw circuit panels
    function drawCircuitPanel(x, title, color, temp, angle, active, ready) {
      ctx.save();

      ctx.fillStyle = "#0b1424";
      ctx.fillRect(x - 125, 125, 250, 105);

      ctx.strokeStyle = active ? "#00ff88" : color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 125, 125, 250, 105);

      ctx.fillStyle = color;
      ctx.font = "bold 17px Consolas";
      ctx.fillText(title, x - 105, 155);

      ctx.fillStyle = "#e8f1ff";
      ctx.font = "bold 25px Consolas";
      ctx.fillText(`${temp.toFixed(1)}°C`, x - 105, 190);

      ctx.fillStyle = "#8ea5c8";
      ctx.font = "13px Consolas";
      ctx.fillText(`ANGLE: ${angle.toFixed(1)}°`, x + 10, 190);

      ctx.fillStyle = active ? "#00ff88" : ready ? "#ffd500" : "#ff7b00";
      ctx.font = "bold 12px Consolas";
      ctx.fillText(
        active ? "ACTIVATED" : ready ? "READY" : "ADJUSTING",
        x - 105,
        213
      );

      ctx.restore();
    }

    drawCircuitPanel(
      300, "CIRCUIT A / BLUE", "#00e5ff",
      p4.tempA, p4.angleA, activeA, readyA
    );

    drawCircuitPanel(
      900, "CIRCUIT B / ORANGE", "#ff7b00",
      p4.tempB, p4.angleB, activeB, readyB
    );

    // Draw target and live bimetallic strips
    function drawStrip(baseX, direction, angle, targetAngle, color, active) {
      const rad = angle * Math.PI / 180;
      const targetRad = targetAngle * Math.PI / 180;

      const tipX = baseX + direction * Math.sin(rad) * stripLength;
      const tipY = baseY - Math.cos(rad) * stripLength;

      const targetX = baseX + direction * Math.sin(targetRad) * stripLength;
      const targetY = baseY - Math.cos(targetRad) * stripLength;

      // Target contact
      ctx.strokeStyle = active ? "#00ff88" : "#ffd500";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Copper layer
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = active ? "#00ff88" : "#ff9a3c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Steel layer
      ctx.strokeStyle = active ? "#7fffc4" : color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(baseX + 5, baseY);
      ctx.lineTo(tipX + 5, tipY);
      ctx.stroke();

      // Strip sensor
      ctx.fillStyle = active ? "#00ff88" : color;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Base clamp
      ctx.fillStyle = "#263c5b";
      ctx.fillRect(baseX - 22, baseY - 12, 44, 25);

      ctx.strokeStyle = "#6688b5";
      ctx.strokeRect(baseX - 22, baseY - 12, 44, 25);

      return { x: tipX, y: tipY };
    }

    const tipA = drawStrip(
      300, 1, p4.angleA,
      (cfg.circuitA.targetTemp - cfg.circuitA.neutralTemp) * cfg.circuitA.anglePerDegC,
      "#00e5ff", activeA
    );

    const tipB = drawStrip(
      900, -1, p4.angleB,
      (cfg.circuitB.targetTemp - cfg.circuitB.neutralTemp) * cfg.circuitB.anglePerDegC,
      "#ff7b00", activeB
    );

    // Main relay connection
    const relayX = 600;
    const relayY = 285;

    ctx.save();
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#263c5b";

    ctx.beginPath();
    ctx.moveTo(tipA.x, tipA.y);
    ctx.lineTo(relayX - 55, relayY);
    ctx.lineTo(relayX + 55, relayY);
    ctx.lineTo(tipB.x, tipB.y);
    ctx.stroke();

    ctx.restore();

    function drawElectricalFlow(points, color, phase) {
      const start = points[0];
      const end = points[1];
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      const progress = ((state.elapsedTime * 0.9 + phase) % 1 + 1) % 1;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(start.x + (end.x - start.x) * progress, start.y + (end.y - start.y) * progress, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (activeA) drawElectricalFlow([tipA, { x: relayX - 55, y: relayY }], "#00e5ff", 0);
    if (activeB) drawElectricalFlow([{ x: relayX + 55, y: relayY }, tipB], "#ff7b00", 0.5);
    if (relayActive) drawElectricalFlow([{ x: relayX - 55, y: relayY }, { x: relayX + 55, y: relayY }], "#00ff88", 0.25);

    // Main relay box
    ctx.fillStyle = "#101d30";
    ctx.fillRect(relayX - 75, relayY - 48, 150, 96);

    ctx.strokeStyle = relayActive ? "#00ff88" : "#6688b5";
    ctx.lineWidth = 3;
    ctx.strokeRect(relayX - 75, relayY - 48, 150, 96);

    ctx.fillStyle = relayActive ? "#00ff88" : "#ffd500";
    ctx.font = "bold 17px Consolas";
    ctx.textAlign = "center";
    ctx.fillText("MAIN RELAY", relayX, relayY - 12);

    ctx.font = "bold 14px Consolas";
    ctx.fillText(
      relayActive ? "ONLINE" : "OFFLINE",
      relayX,
      relayY + 17
    );

    ctx.textAlign = "left";

    // Instructions inside the game scene
    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 15px Consolas";
    ctx.fillText("DUAL CIRCUIT CONTROL SYSTEM", 410, 75);

    ctx.font = "13px Consolas";
    ctx.fillText(`A / D : CIRCUIT A ${p4.selectedCircuit === "A" ? "[SELECTED]" : ""}`, 95, 285);
    ctx.fillText(`LEFT / RIGHT : CIRCUIT B ${!p4.activatedA ? "[LOCKED]" : p4.selectedCircuit === "B" ? "[SELECTED]" : ""}`, 930, 285);
    ctx.fillText("A RANGE 73–77°C", 195, 260);
    ctx.fillText("B RANGE 98–102°C", 805, 260);
    ctx.fillText("TAB : SWITCH CIRCUIT", 475, 390);
    ctx.fillText("SPACE : ACTIVATE", 490, 415);

    // Floor sparks
    drawSparks();
  }

  // Phase 3 SPACE action: activates the circuit only within the 98°C–102°C heat threshold
  function drawPhase5Scene(W, H) {
    const cfg = PHASE_REGISTRY[state.activePhaseKey];
    const p5 = state.phase5;
    drawSubstationBackground(W, H);
    drawMetalWallsAndFloor(W, H);

    const count = p5.circuits.length;
    const positions = count === 1 ? [600] : count === 2 ? [350, 850] : [230, 600, 970];
    const relay = { x: 600, y: 266 };
    const expectedCircuitIndex = getPhase5ExpectedCircuitIndex(cfg, p5);

    (cfg.safeZones || []).forEach((zone) => {
      ctx.fillStyle = "rgba(0, 255, 136, 0.1)";
      ctx.fillRect(zone.min, GAME_META.floorY - 43, zone.max - zone.min, 43);
      ctx.strokeStyle = "rgba(0, 255, 136, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(zone.min, GAME_META.floorY - 43, zone.max - zone.min, 43);
      ctx.fillStyle = "#78ffba";
      ctx.font = "bold 11px Consolas";
      ctx.textAlign = "center";
      ctx.fillText("WIND SHELTER", (zone.min + zone.max) / 2, GAME_META.floorY - 48);
    });

    ctx.save();
    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 18px Consolas";
    ctx.textAlign = "center";
    ctx.fillText(`STAGE ${cfg.phase} · ${cfg.name.toUpperCase()}`, 600, 68);
    ctx.font = "13px Consolas";
    const subStatus = cfg.requiredTokens > 0
      ? `ENERGY TOKENS ${p5.tokensCollected}/${cfg.requiredTokens}`
      : `CIRCUITS ONLINE ${p5.expectedCircuit}/${p5.circuits.length}`;
    ctx.fillText(subStatus, 600, 91);
    ctx.restore();

    p5.circuits.forEach((circuit, index) => {
      const x = positions[index];
      const selected = index === p5.selectedCircuit;
      const inRange = circuit.temperature >= circuit.matchMinTemp && circuit.temperature <= circuit.matchMaxTemp;
      const ready = index === expectedCircuitIndex && inRange && p5.tokensCollected >= cfg.requiredTokens && !p5.surgeWarning && !p5.surgeActive;
      const color = circuit.active ? "#00ff88" : index % 2 === 0 ? "#00e5ff" : "#ff7b00";

      ctx.save();
      ctx.fillStyle = "rgba(8, 16, 29, 0.94)";
      ctx.fillRect(x - 118, 135, 236, 100);
      ctx.strokeStyle = selected ? "#ffd500" : color;
      ctx.lineWidth = selected ? 3 : 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = circuit.active ? 16 : selected ? 8 : 0;
      ctx.strokeRect(x - 118, 135, 236, 100);
      ctx.shadowBlur = 0;
      ctx.textAlign = "left";
      ctx.fillStyle = color;
      ctx.font = "bold 15px Consolas";
      const sequenceNumber = getPhase5ActivationOrder(cfg).indexOf(index) + 1;
      ctx.fillText(`${sequenceNumber}. ${circuit.name}`, x - 100, 163);
      ctx.fillStyle = "#e8f1ff";
      ctx.font = "bold 23px Consolas";
      ctx.fillText(`${circuit.temperature.toFixed(1)}°C`, x - 100, 197);
      ctx.fillStyle = "#8ea5c8";
      ctx.font = "12px Consolas";
      ctx.fillText(`${circuit.matchMinTemp}–${circuit.matchMaxTemp}°C`, x + 8, 197);
      ctx.fillStyle = circuit.active ? "#00ff88" : ready ? "#ffd500" : "#8ea5c8";
      ctx.font = "bold 12px Consolas";
      ctx.fillText(circuit.active ? "ONLINE" : ready ? "READY · SPACE" : selected ? "SELECTED" : "STANDBY", x - 100, 220);
      ctx.restore();

      const baseX = x;
      const baseY = GAME_META.floorY - 70;
      const tipX = baseX + (circuit.angle || 0) * 1.8;
      const tipY = baseY - 115;
      const targetTipX = baseX + ((circuit.targetTemp - 25) * 0.42) * 1.8;
      ctx.save();
      ctx.strokeStyle = circuit.active ? "#00ff88" : "rgba(0, 255, 136, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(targetTipX, tipY, 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineCap = "round";
      ctx.strokeStyle = circuit.active ? color : "#ff9a3c";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = circuit.active ? "#c6fff0" : color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(baseX + 4, baseY);
      ctx.lineTo(tipX + 4, tipY);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 7, 0, Math.PI * 2);
      ctx.fill();
      if (circuit.active) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(relay.x + (index - (count - 1) / 2) * 26, relay.y);
        ctx.stroke();
      }
      ctx.restore();
    });

    const relayStroke = p5.finalRelayOnline
      ? "#00ff88"
      : p5.surgeActive
        ? "#ff3b5c"
        : p5.surgeWarning
          ? "#ff9a3c"
          : "#6688b5";
    ctx.fillStyle = p5.finalRelayOnline ? "#00ff88" : p5.surgeActive ? "#ff526f" : "#ffd500";
    ctx.fillRect(relay.x - 70, relay.y - 27, 140, 54);
    ctx.strokeStyle = relayStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(relay.x - 70, relay.y - 27, 140, 54);
    ctx.fillStyle = "#07101c";
    ctx.font = "bold 14px Consolas";
    ctx.textAlign = "center";
    ctx.fillText("FINAL RELAY", relay.x, relay.y - 4);
    ctx.fillText(
      p5.finalRelayOnline ? "ONLINE" : p5.surgeActive ? "SURGE LOCK" : p5.surgeWarning ? "WARNING" : "STANDBY",
      relay.x,
      relay.y + 16
    );

    if (p5.tokensCollected < cfg.requiredTokens) {
      const pulse = 14 + Math.sin(state.elapsedTime * 6) * 3;
      ctx.save();
      ctx.translate(p5.tokenX, GAME_META.floorY - 94);
      ctx.rotate(state.elapsedTime * 1.8);
      ctx.shadowColor = "#ffd500";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#ffd500";
      ctx.beginPath();
      ctx.moveTo(0, -pulse);
      ctx.lineTo(pulse * 0.72, 0);
      ctx.lineTo(0, pulse);
      ctx.lineTo(-pulse * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const playerY = GAME_META.floorY - 58;
    ctx.fillStyle = "#b6d5f5";
    ctx.fillRect(p5.playerX - 10, playerY - 34, 20, 27);
    ctx.fillStyle = "#ffd4a3";
    ctx.beginPath();
    ctx.arc(p5.playerX, playerY - 43, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(p5.playerX - 12, playerY - 5, 9, 5);
    ctx.fillRect(p5.playerX + 3, playerY - 5, 9, 5);

    ctx.fillStyle = p5.surgeActive || p5.surgeWarning ? "#ff3b5c" : "#00ff88";
    ctx.font = "bold 16px Consolas";
    ctx.textAlign = "right";
    const circuitPowerState = p5.surgeActive
      ? `SURGE ACTIVE · ${p5.surgeRemaining.toFixed(1)}s`
      : p5.surgeWarning
        ? `WARNING · ${p5.surgeRemaining.toFixed(1)}s`
        : `SAFE · ${p5.surgeRemaining.toFixed(1)}s`;
    const topRightHeader = cfg.surgeWindow
      ? circuitPowerState
      : cfg.safeZones
        ? "WIND · SHELTERS"
        : cfg.windStrength > 0
          ? "WIND CONTROL"
          : "THERMAL BAY";
    ctx.fillText(topRightHeader, W - 65, 72);
    ctx.fillStyle = "#8ea5c8";
    ctx.font = "13px Consolas";
    const topRightSub = cfg.windStrength > 0
      ? `WIND ${p5.wind >= 0 ? "+" : ""}${Math.round(p5.wind)}`
      : `SEQUENCE ${Math.min(p5.expectedCircuit + 1, p5.circuits.length)}/${p5.circuits.length}`;
    ctx.fillText(topRightSub, W - 65, 94);
    ctx.textAlign = "left";
    const shelterLabel = cfg.safeZones
      ? (p5.playerInSafeZone ? "SHELTERED" : "EXPOSED")
      : cfg.windStrength > 0
        ? "WIND CONTROL"
        : cfg.surgeWindow
          ? "SURGE WINDOW"
          : "STABLE BAY";
    const floorHint = cfg.requiredTokens > 0
      ? `${shelterLabel} · ←/→ MOVE/TOKENS · A/D TEMPERATURE · TAB SELECT · SPACE ACTIVATE`
      : `${shelterLabel} · A/D TEMPERATURE · TAB SELECT · SPACE ACTIVATE`;
    ctx.fillText(floorHint, 65, GAME_META.floorY + 28);
    drawSparks();
  }

  // Phase 3 SPACE action: activates the circuit only within the 98°C–102°C heat threshold
  function attemptPhase3CircuitActivation() {
    if (state.circuitActivated || state.mode !== "PLAYING") return;

    const cfg = PHASE_REGISTRY["1-3"];
    state.phase3Attempts += 1;

    if (isPhase3ThresholdMatched()) {
      state.circuitActivated = true;
      state.mode = "ACTIVATING";
      state.activationTimer = 0;
      state.cameraShake = 8;
      AudioEngine.circuitActivate();
      showAlert("SUCCESS — CIRCUIT ACTIVATED!", "match", 3.0);

      const tip = getPhase2StripTip(600, GAME_META.floorY - 66, state.stripAngle);
      spawnSparks(tip.x, tip.y, 34, "#00ff88");
      spawnSparks(900, 260, 22, "#00e5ff");
    } else {
      state.incorrectFlashTimer = 1.3;
      state.cameraShake = 3.5;
      AudioEngine.errorBuzz();

      const hint =
        state.currentTemperature < cfg.matchMinTemp
          ? "TOO LOW — HEAT TO 98°C–102°C (↑)"
          : "TOO HIGH — COOL TO 98°C–102°C (↓)";
      showAlert(hint, "error", 2.3);
      spawnSparks(600, GAME_META.floorY - 120, 12, "#ff3b5c");
    }
    updateHUD();
  }

  // Phase 1 E key interaction when standing near substation equipment
  function interactWithNearbyStation() {
    const nearby = state.player.nearbyStation;
    if (!nearby) {
      showInteractToast(
        "SUBSTATION SCANNER",
        "Move near the Control Panel, Bimetallic Strip, or Circuit Latch and press E to inspect."
      );
      AudioEngine.scan();
      return;
    }

    AudioEngine.scan();
    state.inspectedStations.add(nearby.id);

    if (nearby.id === "controlPanel") {
      showInteractToast(
        "ELECTRICAL CONTROL PANEL",
        "Substation Bus A online. Required latch calibration: 75°C (Safe window: 73°C–77°C)."
      );
    } else if (nearby.id === "bimetallicStrip") {
      showInteractToast(
        "BIMETALLIC THERMAL STRIP",
        `Current bend: ${state.stripAngle.toFixed(1)}°. Copper/Invar layers flex toward the plasma coil with D.`
      );
    } else if (nearby.id === "circuitLatch") {
      const statusHint = isTemperatureMatched()
        ? "Thermal lock GREEN! Press SPACE now to engage the Circuit Latch."
        : `Latch locked at ${state.currentTemperature.toFixed(1)}°C. Adjust strip to 73°C–77°C first.`;
      showInteractToast("CIRCUIT LATCH BREAKER", statusHint);
    }
  }

  function showAlert(message, type, durationSeconds) {
    state.alertMessage = message;
    state.alertType = type;
    state.alertTimeout = durationSeconds;
    dom.alertBannerText.textContent = message;
    dom.alertBanner.className = `alert-banner ${type}`;
  }

  function showInteractToast(title, body) {
    dom.interactToastTitle.textContent = title;
    dom.interactToastBody.textContent = body;
    dom.interactToast.classList.remove("hidden");
    state.interactToastTimer = 4.2;
  }

  // --------------------------------------------------------------------------
  // 7. Collision Detection & Proximity Triggers (Phase 1 Room Bounds)
  // --------------------------------------------------------------------------

  // Standard AABB intersection helper reusable across future levels and hazards
  function rectIntersects(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  // Resolves wall collisions and detects which station the player can interact with
  function checkCollisions() {
    const p = state.player;

    for (const wall of wallColliders) {
      if (rectIntersects(p, wall)) {
        if (p.x + p.width / 2 < wall.x + wall.width / 2) {
          p.x = wall.x - p.width;
        } else {
          p.x = wall.x + wall.width;
        }
        p.vx = 0;
      }
    }

    if (p.y + p.height > GAME_META.floorY) {
      p.y = GAME_META.floorY - p.height;
    }

    p.nearbyStation = null;
    const expandedPlayerBox = {
      x: p.x - 16,
      y: p.y,
      width: p.width + 32,
      height: p.height
    };

    for (const key of Object.keys(stations)) {
      const st = stations[key];
      if (rectIntersects(expandedPlayerBox, st)) {
        p.nearbyStation = st;
        break;
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. Tutorial Messages & HUD Synchronization (Phase-Aware)
  // --------------------------------------------------------------------------
  function updateTutorialDisplay() {
    const messages = TUTORIAL_BY_PHASE[state.activePhaseKey] || TUTORIAL_BY_PHASE["1-1"];
    const idx = Math.max(0, Math.min(state.tutorialIndex, messages.length - 1));
    const total = messages.length;

    dom.tutorialMessage.textContent = messages[idx];
    dom.tutorialStepCounter.textContent = `${idx + 1} / ${total}`;

    dom.tutorialDots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "tutorial-dot";
      dot.title = `Tip ${i + 1} of ${total}`;
      if (i < idx) dot.classList.add("completed");
      if (i === idx) dot.classList.add("active");
      dot.addEventListener("click", () => {
        state.tutorialIndex = i;
        updateTutorialDisplay();
      });
      dom.tutorialDots.appendChild(dot);
    }

    dom.btnTutorialNext.textContent = idx === total - 1 ? "RESTART TIPS" : "NEXT";
  }

  function advanceTutorialMessage() {
    const messages = TUTORIAL_BY_PHASE[state.activePhaseKey] || TUTORIAL_BY_PHASE["1-1"];
    if (state.tutorialIndex < messages.length - 1) {
      state.tutorialIndex += 1;
    } else {
      state.tutorialIndex = 0;
    }
    updateTutorialDisplay();
  }

  // Updates all DOM HUD readouts, meters, progress bar, and status indicator
  function formatCountdownMMSS(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateHUD() {
    const cfg = PHASE_REGISTRY[state.activePhaseKey] || PHASE_REGISTRY["1-1"];
    const temp = state.currentTemperature;

    dom.hudGameTitle.textContent = GAME_META.title;
    dom.hudLevel.textContent = `LEVEL ${cfg.level}`;
    dom.hudPhase.textContent = state.activePhaseKey.startsWith("5-") ? `STAGE ${cfg.stageNumber || cfg.phase}` : `PHASE ${cfg.phase}`;
    const displayTemp = Math.abs(temp) < 0.05 ? 0 : temp;
    const displayAngle = Math.abs(state.stripAngle) < 0.05 ? 0 : state.stripAngle;
    dom.hudCurrentTemp.textContent = `${displayTemp.toFixed(1)}°C`;
    dom.hudStripAngle.textContent = `${displayAngle.toFixed(1)}°`;

    if (dom.p5TimerStatus && cfg.timeLimit) {
      const remaining = Math.max(0, cfg.timeLimit - state.phaseTime);
      dom.p5TimerStatus.textContent = formatCountdownMMSS(remaining);
      dom.p5TimerStatus.className = `telemetry-value ${remaining <= 15 ? "status-text-error" : "status-text-ready"}`;
    }

    if (state.activePhaseKey.startsWith("5-")) {
      updatePhase5HUD(cfg);
    } else if (state.activePhaseKey === "1-4") {
      updatePhase4HUD(cfg);
    } else if (state.activePhaseKey === "1-3") {
      updatePhase3HUD(cfg, temp);
    } else if (state.activePhaseKey === "1-2") {
      updatePhase2HUD(cfg, temp);
    } else {
      updatePhase1HUD(cfg, temp);
    }
  }

  function updatePhase1HUD(cfg, temp) {
    const matched = isTemperatureMatched();

    dom.hudTempTargetZone.style.display = "block";
    dom.hudTempTargetZone.style.left = "60.8%";
    dom.hudTempTargetZone.style.width = "3.4%";
    dom.hudTempTargetPin.style.display = "block";
    dom.hudTempTargetPin.style.left = "62.5%";
    dom.hudTargetLabel.textContent = "TARGET TEMP";
    dom.hudTargetTemp.textContent = `${cfg.targetTemp}°C`;
    dom.hudTargetSub.textContent = "Range 73–77°C";
    dom.hudAngleLabel.textContent = "STRIP ANGLE";
    dom.hudAngleSub.textContent = "Bend A / D";
    dom.hudStatusLabel.textContent = "CIRCUIT STATUS";

    const percent = Math.max(0, Math.min(100, (temp / 120) * 100));
    dom.hudTempFill.style.width = `${percent.toFixed(1)}%`;

    dom.hudCurrentTemp.className = "telemetry-value";
    if (matched) {
      dom.hudCurrentTemp.classList.add("temp-match");
    } else if (temp > cfg.matchMaxTemp) {
      dom.hudCurrentTemp.classList.add("temp-over");
    } else if (temp >= 50) {
      dom.hudCurrentTemp.classList.add("temp-warm");
    } else {
      dom.hudCurrentTemp.classList.add("temp-cool");
    }

    dom.hudCircuitDot.className = "status-dot";
    dom.hudCircuitStatus.className = "telemetry-value";

    if (state.circuitActivated) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "ACTIVATED";
    } else if (state.incorrectFlashTimer > 0) {
      dom.hudCircuitDot.classList.add("status-error");
      dom.hudCircuitStatus.classList.add("status-text-error");
      dom.hudCircuitStatus.textContent = "INCORRECT TEMPERATURE";
    } else if (matched) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "TEMPERATURE MATCHED";
    } else {
      dom.hudCircuitDot.classList.add("status-locked");
      dom.hudCircuitStatus.classList.add("status-text-locked");
      dom.hudCircuitStatus.textContent = "LOCKED";
    }
  }

  function updatePhase2HUD(cfg, temp) {
    const matched = isPhase2AngleMatched();
    const progressPct = getPhase2ProgressPercent();

    // Scale temperature bar cleanly from minTemp (-10°C) to maxTemp (110°C)
    dom.hudTempTargetZone.style.display = "none";
    dom.hudTempTargetPin.style.display = "none";
    const tempPct = Math.max(0, Math.min(100, ((temp - cfg.minTemp) / (cfg.maxTemp - cfg.minTemp)) * 100));
    dom.hudTempFill.style.width = `${tempPct.toFixed(1)}%`;

    dom.hudCurrentTemp.className = "telemetry-value";
    if (matched) {
      dom.hudCurrentTemp.classList.add("temp-match");
    } else if (temp > 82) {
      dom.hudCurrentTemp.classList.add("temp-over");
    } else if (temp >= 40) {
      dom.hudCurrentTemp.classList.add("temp-warm");
    } else {
      dom.hudCurrentTemp.classList.add("temp-cool");
    }

    dom.hudTargetLabel.textContent = "TARGET ANGLE";
    dom.hudTargetTemp.textContent = `${cfg.targetAngle.toFixed(1)}°`;
    dom.hudTargetSub.textContent = `Range ${cfg.matchMinAngle}°–${cfg.matchMaxAngle}°`;
    dom.hudAngleLabel.textContent = "BEND ANGLE";
    dom.hudAngleSub.textContent = "Temp ↑ / ↓";
    dom.hudStatusLabel.textContent = "STRIP STATUS";

    dom.hudProgressValue.textContent = `${progressPct}%`;
    dom.hudProgressFill.style.width = `${progressPct}%`;

    dom.hudCircuitDot.className = "status-dot";
    dom.hudCircuitStatus.className = "telemetry-value";

    if (state.circuitActivated) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "SUCCESS";
    } else if (state.incorrectFlashTimer > 0) {
      dom.hudCircuitDot.classList.add("status-error");
      dom.hudCircuitStatus.classList.add("status-text-error");
      dom.hudCircuitStatus.textContent = "NOT ALIGNED";
    } else if (matched) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "READY (SPACE)";
    } else {
      dom.hudCircuitDot.classList.add("status-locked");
      dom.hudCircuitStatus.classList.add("status-text-locked");
      dom.hudCircuitStatus.textContent = "ADJUSTING";
    }
  }

  function updatePhase3HUD(cfg, temp) {
    const matched = isPhase3ThresholdMatched();
    const overheated = temp > cfg.matchMaxTemp;
    const progressPct = getPhase3ProgressPercent();

    // Position the target zone dynamically on the 10°C–135°C Phase 3 scale
    const span = cfg.maxTemp - cfg.minTemp;
    const zoneLeft = ((cfg.matchMinTemp - cfg.minTemp) / span) * 100;
    const zoneWidth = ((cfg.matchMaxTemp - cfg.matchMinTemp) / span) * 100;
    const pinLeft = ((cfg.targetTemp - cfg.minTemp) / span) * 100;

    dom.hudTempTargetZone.style.display = "block";
    dom.hudTempTargetZone.style.left = `${zoneLeft.toFixed(1)}%`;
    dom.hudTempTargetZone.style.width = `${zoneWidth.toFixed(1)}%`;
    dom.hudTempTargetPin.style.display = "block";
    dom.hudTempTargetPin.style.left = `${pinLeft.toFixed(1)}%`;

    const tempPct = Math.max(0, Math.min(100, ((temp - cfg.minTemp) / span) * 100));
    dom.hudTempFill.style.width = `${tempPct.toFixed(1)}%`;

    dom.hudCurrentTemp.className = "telemetry-value";
    if (matched) {
      dom.hudCurrentTemp.classList.add("temp-match");
    } else if (overheated) {
      dom.hudCurrentTemp.classList.add("temp-over");
    } else if (temp >= 55) {
      dom.hudCurrentTemp.classList.add("temp-warm");
    } else {
      dom.hudCurrentTemp.classList.add("temp-cool");
    }

    dom.hudTargetLabel.textContent = "TARGET TEMP";
    dom.hudTargetTemp.textContent = `${cfg.targetTemp}°C`;
    dom.hudTargetSub.textContent = `Range ${cfg.matchMinTemp}–${cfg.matchMaxTemp}°C`;
    dom.hudAngleLabel.textContent = "STRIP ANGLE";
    dom.hudAngleSub.textContent = "Temp ↑ / ↓";
    dom.hudStatusLabel.textContent = "CIRCUIT STATUS";

    dom.hudProgressValue.textContent = `${progressPct}%`;
    dom.hudProgressFill.style.width = `${progressPct}%`;

    dom.hudCircuitDot.className = "status-dot";
    dom.hudCircuitStatus.className = "telemetry-value";

    if (state.circuitActivated) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "ACTIVATED";
    } else if (state.incorrectFlashTimer > 0) {
      dom.hudCircuitDot.classList.add("status-error");
      dom.hudCircuitStatus.classList.add("status-text-error");
      dom.hudCircuitStatus.textContent = overheated ? "TOO HIGH" : "TOO LOW";
    } else if (matched) {
      dom.hudCircuitDot.classList.add("status-matched");
      dom.hudCircuitStatus.classList.add("status-text-matched");
      dom.hudCircuitStatus.textContent = "READY (SPACE)";
    } else if (overheated) {
      dom.hudCircuitDot.classList.add("status-error");
      dom.hudCircuitStatus.classList.add("status-text-error");
      dom.hudCircuitStatus.textContent = "OVERHEAT (>102°C)";
    } else {
      dom.hudCircuitDot.classList.add("status-locked");
      dom.hudCircuitStatus.classList.add("status-text-locked");
      dom.hudCircuitStatus.textContent = "INACTIVE";
    }
  }

  function updatePhase4HUD(cfg) {
    const p4 = state.phase4;
    const readyA = isPhase4ReadyA();
    const readyB = isPhase4ReadyB();

    dom.p4CardA.classList.toggle("p4-selected", p4.selectedCircuit === "A");
    dom.p4CardB.classList.toggle("p4-selected", p4.selectedCircuit === "B");
    dom.p4CardA.classList.toggle("p4-active", p4.activatedA);
    dom.p4CardB.classList.toggle("p4-active", p4.activatedB);

    // Circuit A telemetry
    dom.p4TempA.textContent = `${p4.tempA.toFixed(1)}°C`;
    dom.p4AngleA.textContent = `Angle: ${p4.angleA.toFixed(1)}°`;
    const pctA = Math.max(0, Math.min(100, ((p4.tempA - cfg.circuitA.minTemp) / (cfg.circuitA.maxTemp - cfg.circuitA.minTemp)) * 100));
    const zoneLeftA = ((cfg.circuitA.matchMinTemp - cfg.circuitA.minTemp) / (cfg.circuitA.maxTemp - cfg.circuitA.minTemp)) * 100;
    const zoneWidthA = ((cfg.circuitA.matchMaxTemp - cfg.circuitA.matchMinTemp) / (cfg.circuitA.maxTemp - cfg.circuitA.minTemp)) * 100;
    dom.p4ZoneA.style.left = `${zoneLeftA.toFixed(1)}%`;
    dom.p4ZoneA.style.width = `${zoneWidthA.toFixed(1)}%`;
    dom.p4FillA.style.width = `${pctA.toFixed(1)}%`;

    dom.p4TempA.className = "telemetry-value";
    dom.p4TempA.classList.add(p4.activatedA || readyA ? "temp-match" : p4.tempA > cfg.circuitA.matchMaxTemp ? "temp-over" : "temp-cool");

    dom.p4StatusA.className = "p4-status-tag";
    if (p4.activatedA) {
      dom.p4StatusA.classList.add("status-text-matched");
      dom.p4StatusA.textContent = "CIRCUIT A ACTIVATED";
    } else if (p4.flashA > 0) {
      dom.p4StatusA.classList.add("status-text-error");
      dom.p4StatusA.textContent = p4.tempA < cfg.circuitA.matchMinTemp ? "TOO LOW" : "TOO HIGH";
    } else if (readyA) {
      dom.p4StatusA.classList.add("status-text-matched");
      dom.p4StatusA.textContent = "CIRCUIT A READY";
    } else {
      dom.p4StatusA.classList.add("status-text-locked");
      dom.p4StatusA.textContent = "LOCKED";
    }

    // Circuit B telemetry
    dom.p4TempB.textContent = `${p4.tempB.toFixed(1)}°C`;
    dom.p4AngleB.textContent = `Angle: ${p4.angleB.toFixed(1)}°`;
    const pctB = Math.max(0, Math.min(100, ((p4.tempB - cfg.circuitB.minTemp) / (cfg.circuitB.maxTemp - cfg.circuitB.minTemp)) * 100));
    const zoneLeftB = ((cfg.circuitB.matchMinTemp - cfg.circuitB.minTemp) / (cfg.circuitB.maxTemp - cfg.circuitB.minTemp)) * 100;
    const zoneWidthB = ((cfg.circuitB.matchMaxTemp - cfg.circuitB.matchMinTemp) / (cfg.circuitB.maxTemp - cfg.circuitB.minTemp)) * 100;
    dom.p4ZoneB.style.left = `${zoneLeftB.toFixed(1)}%`;
    dom.p4ZoneB.style.width = `${zoneWidthB.toFixed(1)}%`;
    dom.p4FillB.style.width = `${pctB.toFixed(1)}%`;

    dom.p4TempB.className = "telemetry-value";
    dom.p4TempB.classList.add(p4.activatedB || readyB ? "temp-match" : p4.tempB > cfg.circuitB.matchMaxTemp ? "temp-over" : "temp-warm");

    dom.p4StatusB.className = "p4-status-tag";
    if (p4.activatedB) {
      dom.p4StatusB.classList.add("status-text-matched");
      dom.p4StatusB.textContent = "CIRCUIT B ACTIVATED";
    } else if (!p4.activatedA) {
      dom.p4StatusB.classList.add("status-text-locked");
      dom.p4StatusB.textContent = "LOCKED (NEED A)";
    } else if (p4.flashB > 0) {
      dom.p4StatusB.classList.add("status-text-error");
      dom.p4StatusB.textContent = p4.tempB < cfg.circuitB.matchMinTemp ? "TOO LOW" : "TOO HIGH";
    } else if (readyB) {
      dom.p4StatusB.classList.add("status-text-matched");
      dom.p4StatusB.textContent = "CIRCUIT B READY";
    } else {
      dom.p4StatusB.classList.add("status-text-locked");
      dom.p4StatusB.textContent = "UNLOCKED";
    }

    // Main relay & live score
    dom.p4Score.textContent = `SCORE: ${state.cumulativeScore + p4.liveScore}`;
    dom.p4RelayDot.className = "status-dot";
    dom.p4RelayStatus.className = "telemetry-value";
    if (p4.relayOnline) {
      dom.p4RelayDot.classList.add("status-matched");
      dom.p4RelayStatus.classList.add("status-text-matched");
      dom.p4RelayStatus.textContent = "MAIN RELAY ONLINE";
    } else if (p4.activatedA && p4.activatedB) {
      dom.p4RelayDot.classList.add("status-matched");
      dom.p4RelayStatus.classList.add("status-text-matched");
      dom.p4RelayStatus.textContent = "READY (SPACE)";
    } else {
      dom.p4RelayDot.classList.add("status-locked");
      dom.p4RelayStatus.classList.add("status-text-locked");
      dom.p4RelayStatus.textContent = "OFFLINE";
    }
  }

  function updatePhase5HUD(cfg) {
    const p5 = state.phase5;
    const circuit = p5.circuits[p5.selectedCircuit] || p5.circuits[0];
    if (!circuit) return;
    const expectedCircuitIndex = getPhase5ExpectedCircuitIndex(cfg, p5);
    const inTemperatureRange = circuit.temperature >= circuit.matchMinTemp && circuit.temperature <= circuit.matchMaxTemp;

    const span = circuit.maxTemp - circuit.minTemp;
    const fill = Math.max(0, Math.min(100, ((circuit.temperature - circuit.minTemp) / span) * 100));
    const zoneLeft = ((circuit.matchMinTemp - circuit.minTemp) / span) * 100;
    const zoneWidth = ((circuit.matchMaxTemp - circuit.matchMinTemp) / span) * 100;
    dom.p5CircuitName.textContent = `${circuit.name} · ${p5.selectedCircuit + 1}/${p5.circuits.length}`;
    dom.p5Temperature.textContent = `${circuit.temperature.toFixed(1)}°C`;
    dom.p5Temperature.className = "telemetry-value";
    dom.p5Temperature.classList.add(circuit.active ? "temp-match" : circuit.temperature > circuit.matchMaxTemp ? "temp-over" : "temp-cool");
    dom.p5TemperatureFill.style.width = `${fill.toFixed(1)}%`;
    dom.p5TargetZone.style.left = `${zoneLeft.toFixed(1)}%`;
    dom.p5TargetZone.style.width = `${zoneWidth.toFixed(1)}%`;
    dom.p5TargetRange.textContent = `TARGET ${circuit.targetTemp}°C · RANGE ${circuit.matchMinTemp}–${circuit.matchMaxTemp}°C`;
    dom.p5CircuitStatus.className = "p4-status-tag";
    if (circuit.active) {
      dom.p5CircuitStatus.classList.add("status-text-matched");
      dom.p5CircuitStatus.textContent = "ACTIVATED";
    } else if (p5.selectedCircuit !== expectedCircuitIndex) {
      dom.p5CircuitStatus.classList.add("status-text-locked");
      dom.p5CircuitStatus.textContent = "OUT OF ORDER";
    } else if (p5.tokensCollected < cfg.requiredTokens) {
      dom.p5CircuitStatus.classList.add("status-text-locked");
      dom.p5CircuitStatus.textContent = "NEED TOKENS";
    } else if (p5.surgeWarning) {
      dom.p5CircuitStatus.classList.add("status-text-error");
      dom.p5CircuitStatus.textContent = "SURGE WARNING";
    } else if (p5.surgeActive) {
      dom.p5CircuitStatus.classList.add("status-text-error");
      dom.p5CircuitStatus.textContent = "SURGE ACTIVE";
    } else if (inTemperatureRange) {
      dom.p5CircuitStatus.classList.add("status-text-matched");
      dom.p5CircuitStatus.textContent = "READY";
    } else {
      dom.p5CircuitStatus.classList.add("status-text-locked");
      dom.p5CircuitStatus.textContent = "ADJUSTING";
    }

    dom.p5CircuitList.replaceChildren();
    p5.circuits.forEach((item, index) => {
      const row = document.createElement("span");
      row.className = `p5-circuit-chip${index === p5.selectedCircuit ? " selected" : ""}${item.active ? " active" : ""}`;
      const step = getPhase5ActivationOrder(cfg).indexOf(index) + 1;
      row.textContent = `${step}. ${item.name}: ${item.active ? "ONLINE" : `${item.temperature.toFixed(0)}°C`}`;
      dom.p5CircuitList.appendChild(row);
    });

    dom.p5Score.textContent = `SCORE: ${state.cumulativeScore + (p5.liveScore || 0)}`;
    dom.p5TimerStatus.classList.toggle("hidden", !cfg.timeLimit);
    if (cfg.timeLimit) {
      dom.p5TimerStatus.textContent = `TIME ${Math.ceil(p5.timeRemaining)}s`;
      dom.p5TimerStatus.className = `telemetry-value ${p5.timeRemaining <= 15 ? "status-text-error" : "status-text-matched"}`;
    }
    dom.p5RunStatus.textContent = cfg.requiredTokens > 0
      ? `TOKENS ${p5.tokensCollected} / ${cfg.requiredTokens} · ${p5.expectedCircuit}/${p5.circuits.length} ONLINE`
      : `${p5.expectedCircuit} / ${p5.circuits.length} CIRCUITS ONLINE`;
    dom.p5RunStatus.className = `telemetry-value ${p5.finalRelayOnline ? "status-text-matched" : "status-text-locked"}`;
    dom.p5SurgeTrack.classList.toggle("hidden", !cfg.surgeWindow);
    dom.p5SurgeFill.style.width = `${Math.max(0, Math.min(100, p5.surgeProgress * 100)).toFixed(1)}%`;
    dom.p5SurgeTrack.setAttribute("aria-valuenow", `${Math.round(p5.surgeProgress * 100)}`);
    if (cfg.surgeWindow) {
      const surgeLabel = p5.surgeActive ? "SURGE" : p5.surgeWarning ? "WARNING" : "SAFE WINDOW";
      const hazardNumber = p5.surgeWindowCount > 1 ? ` ${p5.surgeWindowIndex || p5.surgeWindowCount}/${p5.surgeWindowCount}` : "";
      dom.p5WindStatus.textContent = `${surgeLabel}${hazardNumber} ${p5.surgeRemaining.toFixed(1)}s · WIND ${p5.wind >= 0 ? "+" : ""}${Math.round(p5.wind)}${p5.playerInSafeZone ? " · SHELTER" : ""}`;
      dom.p5WindStatus.className = `telemetry-sub ${p5.surgeActive || p5.surgeWarning ? "status-text-error" : "status-text-matched"}`;
    } else if (cfg.windStrength === 0) {
      dom.p5WindStatus.textContent = "STABLE BAY · NO WIND";
      dom.p5WindStatus.className = "telemetry-sub";
    } else {
      const windLabel = p5.playerInSafeZone ? "SAFE ZONE" : p5.wind === 0 ? "CALM" : "EXPOSED";
      dom.p5WindStatus.textContent = `WIND ${Math.round(p5.wind)} · ${windLabel}`;
      dom.p5WindStatus.className = "telemetry-sub";
    }
  }

  // --------------------------------------------------------------------------
  // 9. Phase Completion & Next-Phase Transitions (Phase 1 -> 2 -> 3 -> 4 -> 5)
  // --------------------------------------------------------------------------
  function completePhase() {
    const phaseKey = state.activePhaseKey;
    const cfg = PHASE_REGISTRY[phaseKey];
    state.completedPhaseKey = phaseKey;
    const completedNumber = cfg?.stageNumber || cfg?.phase;
    if (completedNumber) {
      state.completedStagesSet.add(completedNumber);
    }

    // Unlock the subsequent stage immediately on completion so Level Select updates
    // even if the player clicks Main Menu instead of Continue.
    if (phaseKey === "1-1" && PHASE_REGISTRY["1-2"]) PHASE_REGISTRY["1-2"].unlocked = true;
    else if (phaseKey === "1-2" && PHASE_REGISTRY["1-3"]) PHASE_REGISTRY["1-3"].unlocked = true;
    else if (phaseKey === "1-3" && PHASE_REGISTRY["1-4"]) PHASE_REGISTRY["1-4"].unlocked = true;
    else if (phaseKey === "1-4" && PHASE_REGISTRY["5-5"]) PHASE_REGISTRY["5-5"].unlocked = true;
    else if (phaseKey.startsWith("5-") && completedNumber) {
      const nextStageKey = `5-${completedNumber + 1}`;
      if (PHASE_REGISTRY[nextStageKey]) PHASE_REGISTRY[nextStageKey].unlocked = true;
    }
    saveProgress();

    if (phaseKey.startsWith("5-")) {
      const p5 = state.phase5;
      const stageNumber = cfg.phase;
      const stageBonus = Math.max(250, Math.round(700 - state.phaseTime * 8));
      const stageScore = (p5.liveScore || 0) + stageBonus;
      state.scoreBreakdown = { precision: p5.liveScore || 0, inspection: 100 * cfg.requiredTokens, time: stageBonus, total: stageScore };
      const safeScore = Number.isFinite(stageScore) ? Math.max(0, stageScore) : 0;
      state.cumulativeScore += safeScore;
      if (!p5.completedStages.includes(stageNumber)) p5.completedStages.push(stageNumber);
      refreshLevelSelect();

      if (phaseKey === "5-20") {
        if (PHASE_REGISTRY["1-5"]) PHASE_REGISTRY["1-5"].unlocked = true;
        dom.phase5CarryScore.textContent = `${state.cumulativeScore}`;
        dom.phase5CompletedStages.textContent = p5.completedStages.slice().sort((a, b) => a - b).join(" · ");
        state.mode = "PHASE5";
        dom.overlayPhase5.classList.add("active");
        return;
      }

      dom.completeEyebrow.textContent = `STAGE ${stageNumber} CLEAR · ${cfg.name.toUpperCase()}`;
      dom.completeTitle.textContent = `STAGE ${stageNumber} COMPLETED`;
      dom.completeSubtitle.textContent = `${p5.circuits.length} circuit${p5.circuits.length === 1 ? "" : "s"} latched, ${p5.tokensCollected} energy token${p5.tokensCollected === 1 ? "" : "s"} secured.`;
      dom.scorePrecisionLabel.textContent = "Circuit Precision Bonus";
      dom.scoreInspectLabel.textContent = "Energy Token Bonus";
      dom.scoreTimeLabel.textContent = "Stage Efficiency Bonus";
      dom.scorePrecision.textContent = `+${state.scoreBreakdown.precision}`;
      dom.scoreInspect.textContent = `+${state.scoreBreakdown.inspection}`;
      dom.scoreTime.textContent = `+${state.scoreBreakdown.time}`;
      dom.scoreTotal.textContent = `${stageScore}`;
      dom.btnContinuePhase2.textContent = `CONTINUE TO STAGE ${stageNumber + 1}`;
      setOverlayState("COMPLETED");
      return;
    } else if (phaseKey === "1-4") {
      const p4 = state.phase4;
      const devTotal =
        Math.abs(p4.tempA - cfg.circuitA.targetTemp) +
        Math.abs(p4.tempB - cfg.circuitB.targetTemp);
      const precisionBonus = Math.round(Math.max(500, 1200 - devTotal * 90));
      const sequenceBonus = p4.attempts <= 3 ? 400 : Math.max(150, 400 - (p4.attempts - 3) * 60);
      const timeBonus = Math.round(Math.max(150, 700 - state.phaseTime * 6));
      const totalScore = precisionBonus + sequenceBonus + timeBonus;

      state.scoreBreakdown = {
        precision: precisionBonus,
        inspection: sequenceBonus,
        time: timeBonus,
        total: totalScore
      };
      state.cumulativeScore += totalScore;

      dom.completeEyebrow.textContent = "DUAL CONDUIT SYNCHRONIZED · MAIN RELAY ONLINE";
      dom.completeTitle.textContent = "PHASE 4 COMPLETED";
      dom.completeSubtitle.textContent = "Circuits A & B stabilized in sequence and substation Main Relay energized!";
      dom.scorePrecisionLabel.textContent = "Dual-Circuit Precision Bonus";
      dom.scoreInspectLabel.textContent = "Sequential Activation Bonus";
      dom.scoreTimeLabel.textContent = "Time Efficiency Bonus";
      dom.btnContinuePhase2.textContent = "CONTINUE TO PHASE 5";
    } else if (phaseKey === "1-3") {
      const tempDeviation = Math.abs(state.currentTemperature - cfg.targetTemp);
      const precisionBonus = Math.round(Math.max(500, 1000 - tempDeviation * 150));
      const attemptBonus = state.phase3Attempts <= 1 ? 350 : Math.max(100, 350 - (state.phase3Attempts - 1) * 75);
      const timeBonus = Math.round(Math.max(150, 650 - state.phaseTime * 7));
      const totalScore = precisionBonus + attemptBonus + timeBonus;

      state.scoreBreakdown = {
        precision: precisionBonus,
        inspection: attemptBonus,
        time: timeBonus,
        total: totalScore
      };
      state.cumulativeScore += totalScore;

      dom.completeEyebrow.textContent = "HEAT THRESHOLD LOCKED · CIRCUIT ENERGIZED";
      dom.completeTitle.textContent = "PHASE 3 COMPLETED";
      dom.completeSubtitle.textContent = "100°C thermal threshold reached and laboratory circuit activated!";
      dom.scorePrecisionLabel.textContent = "Threshold Precision Bonus";
      dom.scoreInspectLabel.textContent = "Clean Activation Bonus";
      dom.scoreTimeLabel.textContent = "Time Efficiency Bonus";
      dom.btnContinuePhase2.textContent = "CONTINUE TO PHASE 4";
    } else if (phaseKey === "1-2") {
      const angleDeviation = Math.abs(state.stripAngle - cfg.targetAngle);
      const precisionBonus = Math.round(Math.max(500, 1000 - angleDeviation * 140));
      const calibrationBonus = state.phase2Checks <= 1 ? 300 : Math.max(100, 300 - (state.phase2Checks - 1) * 60);
      const timeBonus = Math.round(Math.max(150, 600 - state.phaseTime * 7));
      const totalScore = precisionBonus + calibrationBonus + timeBonus;

      state.scoreBreakdown = {
        precision: precisionBonus,
        inspection: calibrationBonus,
        time: timeBonus,
        total: totalScore
      };
      state.cumulativeScore += totalScore;

      dom.completeEyebrow.textContent = "CALIBRATION SUCCESS · STRIP ALIGNED";
      dom.completeTitle.textContent = "PHASE 2 COMPLETED";
      dom.completeSubtitle.textContent = "Bimetallic strip bent smoothly to the target angle and verified!";
      dom.scorePrecisionLabel.textContent = "Bending Precision Bonus";
      dom.scoreInspectLabel.textContent = "First-Try Calibration Bonus";
      dom.scoreTimeLabel.textContent = "Time Efficiency Bonus";
      dom.btnContinuePhase2.textContent = "CONTINUE TO PHASE 3";
    } else {
      const deviation = Math.abs(state.currentTemperature - cfg.targetTemp);
      const precisionBonus = Math.round(Math.max(400, 1000 - deviation * 150));
      const inspectionBonus = state.inspectedStations.size * 150;
      const timeBonus = Math.round(Math.max(100, 600 - state.phaseTime * 8));
      const totalScore = precisionBonus + inspectionBonus + timeBonus;

      state.scoreBreakdown = {
        precision: precisionBonus,
        inspection: inspectionBonus,
        time: timeBonus,
        total: totalScore
      };
      state.cumulativeScore += totalScore;

      dom.completeEyebrow.textContent = "CIRCUIT ONLINE · SUBSTATION STABILIZED";
      dom.completeTitle.textContent = "PHASE 1 COMPLETED";
      dom.completeSubtitle.textContent = "Plasma conduit synchronized and circuit latch engaged cleanly.";
      dom.scorePrecisionLabel.textContent = "Thermal Precision Bonus";
      dom.scoreInspectLabel.textContent = "Substation Inspection Bonus";
      dom.scoreTimeLabel.textContent = "Time Efficiency Bonus";
      dom.btnContinuePhase2.textContent = "CONTINUE TO PHASE 2";
    }

    dom.scorePrecision.textContent = `+${state.scoreBreakdown.precision}`;
    dom.scoreInspect.textContent = `+${state.scoreBreakdown.inspection}`;
    dom.scoreTime.textContent = `+${state.scoreBreakdown.time}`;
    dom.scoreTotal.textContent = `${state.scoreBreakdown.total}`;

    setOverlayState("COMPLETED");
  }

  // Advances cleanly: Phase 1 -> 2 -> 3 -> 4 -> unlocks Phase 5 placeholder
  function proceedToNextPhase() {
    if (state.completedPhaseKey === "1-1") {
      startPhase("1-2");
    } else if (state.completedPhaseKey === "1-2") {
      PHASE_REGISTRY["1-3"].unlocked = true;
      startPhase("1-3");
    } else if (state.completedPhaseKey === "1-3") {
      PHASE_REGISTRY["1-4"].unlocked = true;
      startPhase("1-4");
    } else if (state.completedPhaseKey === "1-4") {
      PHASE_REGISTRY["5-5"].unlocked = true;
      startPhase("5-5");
    } else if (state.completedPhaseKey.startsWith("5-")) {
      const completedCfg = PHASE_REGISTRY[state.completedPhaseKey];
      const nextKey = `5-${completedCfg.stageNumber + 1}`;
      if (PHASE_REGISTRY[nextKey]) {
        PHASE_REGISTRY[nextKey].unlocked = true;
        startPhase(nextKey);
      }
    } else {
      PHASE_REGISTRY["1-5"].unlocked = true;
      state.activePhaseKey = "1-5";
      dom.hudLevel.textContent = "LEVEL 2";
      dom.hudPhase.textContent = "PHASE 5";
      dom.hudPhaseSubtitle.textContent = "Phase 5: Unlocked";
      dom.hudPhaseSubtitle.classList.remove("hidden");
      dom.phase5CarryScore.textContent = `${state.cumulativeScore}`;
      setOverlayState("PHASE5");
    }
  }

  // --------------------------------------------------------------------------
  // 10. Particles & Main Simulation Loop
  // --------------------------------------------------------------------------
  function spawnSparks(x, y, count, color) {
    if (state.sparks.length >= 240) {
      state.sparks.splice(0, state.sparks.length - 239);
    }
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 190;
      state.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        size: 2 + Math.random() * 2.5,
        color
      });
    }
  }

  function updateParticles(dt) {
    const flowBoost = state.circuitActivated ? 2.4 : 1 + Math.max(0, state.stripAngle) / 70;
    for (const node of state.plasmaNodes) {
      node.progress = (node.progress + node.speed * flowBoost * dt) % 1;
    }

    // Ambient thermal sparks in Phase 1 when heated
    if (
      state.activePhaseKey === "1-1" &&
      state.mode === "PLAYING" &&
      state.currentTemperature > 60 &&
      Math.random() < dt * 7
    ) {
      const sparkColor = isTemperatureMatched() ? "#00ff88" : "#ff9a3c";
      spawnSparks(595 + (Math.random() - 0.5) * 26, GAME_META.floorY - 115, 1, sparkColor);
    }

    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const s = state.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt;
      s.life -= dt;
      if (s.life <= 0) {
        state.sparks.splice(i, 1);
      }
    }
  }

  function updateTimers(dt) {
    if (state.incorrectFlashTimer > 0) {
      state.incorrectFlashTimer = Math.max(0, state.incorrectFlashTimer - dt);
    }

    if (state.alertTimeout > 0) {
      state.alertTimeout -= dt;
      if (state.alertTimeout <= 0) {
        dom.alertBanner.classList.add("hidden");
      }
    }

    if (state.interactToastTimer > 0) {
      state.interactToastTimer -= dt;
      if (state.interactToastTimer <= 0) {
        dom.interactToast.classList.add("hidden");
      }
    }

    if (state.cameraShake > 0) {
      state.cameraShake = Math.max(0, state.cameraShake - dt * 18);
    }
  }

  function gameLoop(timestamp) {
    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    lastTimestamp = timestamp;
    state.elapsedTime += dt;

    if (state.mode === "PLAYING") {
      state.phaseTime += dt;
      const activeCfg = PHASE_REGISTRY[state.activePhaseKey];
      if (activeCfg && activeCfg.timeLimit && !state.activePhaseKey.startsWith("5-")) {
        if (state.phaseTime >= activeCfg.timeLimit) {
          clearHeldKeys();
          dom.stageFailureTitle.textContent = "TIME EXPIRED";
          dom.stageFailureMessage.textContent = `Stage ${activeCfg.stageNumber || activeCfg.phase} ran out of time. Restart the stage to try again.`;
          setOverlayState("FAILED");
          return;
        }
      }
      if (state.activePhaseKey.startsWith("5-")) {
        updatePhase5Stage(dt);
      } else if (state.activePhaseKey === "1-4") {
        updatePhase4Circuits(dt);
      } else if (state.activePhaseKey === "1-3") {
        updatePhase3HeatThreshold(dt);
      } else if (state.activePhaseKey === "1-2") {
        updatePhase2ThermalBending(dt);
      } else {
        updatePlayerMovement(dt);
        checkCollisions();
        updateBimetallicStrip(dt);
        simulateTemperature(dt);
      }
      updateParticles(dt);
      updateTimers(dt);
      updateHUD();
    } else if (state.mode === "ACTIVATING") {
      state.activationTimer += dt;
      updateParticles(dt);
      updateTimers(dt);
      if (Math.random() < dt * 20) {
        const sparkX = state.activePhaseKey === "1-4" ? 600 : state.activePhaseKey === "1-3" ? 730 : state.activePhaseKey === "1-2" ? 660 : 950;
        const sparkY = state.activePhaseKey === "1-4" ? 200 : state.activePhaseKey === "1-3" ? 280 : state.activePhaseKey === "1-2" ? 310 : GAME_META.floorY - 125;
        spawnSparks(sparkX + (Math.random() - 0.5) * 40, sparkY, 2, "#00ff88");
      }
      if (state.activationTimer >= 1.7) {
        completePhase();
      }
      updateHUD();
    } else {
      updateParticles(dt * 0.65);
    }

    renderScene();
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  // --------------------------------------------------------------------------
  // 11. 2D Industrial Canvas Renderer (Phases 1, 2, 3 & 4 Environments)
  // --------------------------------------------------------------------------
  function drawTitleBackground(W, H) {
    const background = ctx.createLinearGradient(0, 0, W, H);
    background.addColorStop(0, "#040811");
    background.addColorStop(0.52, "#071629");
    background.addColorStop(1, "#090c18");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(790, 290, 12, 790, 290, 420);
    glow.addColorStop(0, "rgba(0, 229, 255, 0.16)");
    glow.addColorStop(0.48, "rgba(0, 102, 153, 0.07)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(300, 0, W - 300, H);

    ctx.save();
    ctx.strokeStyle = "rgba(94, 143, 183, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    drawTitleCircuitPath(
      [{ x: -30, y: 440 }, { x: 310, y: 440 }, { x: 470, y: 330 }, { x: 720, y: 330 }, { x: 875, y: 190 }, { x: 1230, y: 190 }],
      "#00dfff",
      0
    );
    drawTitleCircuitPath(
      [{ x: -30, y: 510 }, { x: 220, y: 510 }, { x: 395, y: 395 }, { x: 625, y: 395 }, { x: 805, y: 495 }, { x: 1230, y: 495 }],
      "#ff7b32",
      0.48
    );

    const coreX = 790;
    const coreY = 292;
    const pulse = 1 + Math.sin(state.elapsedTime * 2.4) * 0.07;
    ctx.save();
    ctx.translate(coreX, coreY);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
    ctx.lineWidth = 2;
    for (let ring = 0; ring < 4; ring++) {
      ctx.beginPath();
      ctx.arc(0, 0, 58 + ring * 22, -0.75, Math.PI * 1.58);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7cefff";
    ctx.shadowColor = "#00dfff";
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e9ffff";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < 26; i++) {
      const x = (i * 193 + state.elapsedTime * (18 + i % 4 * 5)) % W;
      const y = 70 + ((i * 89) % 450) + Math.sin(state.elapsedTime * 1.5 + i) * 8;
      const alpha = 0.18 + (Math.sin(state.elapsedTime * 2 + i * 0.8) + 1) * 0.17;
      ctx.fillStyle = `rgba(128, 222, 255, ${alpha})`;
      ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
  }

  function drawTitleCircuitPath(points, color, phase) {
    ctx.save();
    ctx.strokeStyle = `${color}55`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.stroke();

    let totalLength = 0;
    const segments = [];
    for (let i = 1; i < points.length; i++) {
      const start = points[i - 1];
      const end = points[i];
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      segments.push({ start, end, length });
      totalLength += length;
    }

    const distance = ((state.elapsedTime * 190 + phase * totalLength) % totalLength + totalLength) % totalLength;
    let remaining = distance;
    for (const segment of segments) {
      if (remaining <= segment.length) {
        const ratio = remaining / segment.length;
        const x = segment.start.x + (segment.end.x - segment.start.x) * ratio;
        const y = segment.start.y + (segment.end.y - segment.start.y) * ratio;
        ctx.fillStyle = "#f4ffff";
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      remaining -= segment.length;
    }
    ctx.restore();
  }

  function renderScene() {
    const W = GAME_META.canvasWidth;
    const H = GAME_META.canvasHeight;

    ctx.save();
    if (state.cameraShake > 0) {
      const dx = (Math.random() - 0.5) * state.cameraShake;
      const dy = (Math.random() - 0.5) * state.cameraShake;
      ctx.translate(dx, dy);
    }

    if (state.mode === "START") {
      drawTitleBackground(W, H);
    } else if (state.activePhaseKey.startsWith("5-")) {
      drawPhase5Scene(W, H);
    } else if (state.activePhaseKey === "1-4") {
      drawPhase4Scene(W, H);
    } else if (state.activePhaseKey === "1-3") {
      drawPhase3Scene(W, H);
    } else if (state.activePhaseKey === "1-2") {
      drawPhase2Scene(W, H);
    } else {
      drawSubstationBackground(W, H);
      drawMetalWallsAndFloor(W, H);
      drawPlasmaConduitNetwork();
      drawWallTemperaturePanel();
      drawControlPanelStation();
      drawBimetallicStripAssembly();
      drawCircuitLatchAssembly();
      drawPlayerCharacter();
      drawSparks();
      drawProximityPrompt();
    }

    ctx.restore();
  }

  // Computes curved bimetallic tip coordinates for central laboratory rigs (Phases 2 & 3)
  function getPhase2StripTip(baseX, baseY, angleDeg) {
    const length = 188;
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: baseX + Math.sin(rad) * length,
      y: baseY - Math.cos(rad) * length
    };
  }

  // Renders Phase 3's Heat Threshold Laboratory (Thermal Lab 03)
  function drawPhase3Scene(W, H) {
    drawSubstationBackground(W, H);
    drawMetalWallsAndFloor(W, H);

    const cfg = PHASE_REGISTRY["1-3"];
    const centerX = 600;
    const baseY = GAME_META.floorY - 66;
    const matched = isPhase3ThresholdMatched();
    const overheated = state.currentTemperature > cfg.matchMaxTemp;
    const active = state.circuitActivated;

    // Target bend angle corresponding to 100°C threshold (42.0°)
    const targetAngle = (cfg.targetTemp - cfg.neutralTemp) * cfg.anglePerDegC;
    const minTargetAngle = (cfg.matchMinTemp - cfg.neutralTemp) * cfg.anglePerDegC;
    const maxTargetAngle = (cfg.matchMaxTemp - cfg.neutralTemp) * cfg.anglePerDegC;
    const contactTip = getPhase2StripTip(centerX, baseY, targetAngle);

    // 1. Heating System Pedestal & Induction Burner
    drawPhase3HeatingSystem(centerX, matched, overheated, active);

    // 2. Protractor Scale & Green Heat Threshold Zone (98°C–102°C)
    const dialRadius = 212;
    ctx.save();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.2)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, baseY, dialRadius, -Math.PI * 0.65, -Math.PI * 0.1);
    ctx.stroke();

    const startRad = -Math.PI / 2 + (minTargetAngle * Math.PI) / 180;
    const endRad = -Math.PI / 2 + (maxTargetAngle * Math.PI) / 180;
    ctx.fillStyle = active || matched ? "rgba(0, 255, 136, 0.28)" : "rgba(0, 255, 136, 0.12)";
    ctx.beginPath();
    ctx.moveTo(centerX, baseY);
    ctx.arc(centerX, baseY, dialRadius, startRad, endRad);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, baseY, dialRadius, startRad, endRad);
    ctx.stroke();
    ctx.restore();

    // 3. Circuit Connection & Target Contact Terminal at 100°C Position
    drawPhase3CircuitConnection(contactTip, matched, overheated, active);

    // 4. Central Temperature-Reactive Bimetallic Strip
    const tip = getPhase2StripTip(centerX, baseY, state.stripAngle);
    const mid = getPhase2StripTip(centerX, baseY, state.stripAngle * 0.42);
    const ctrlX = centerX + (mid.x - centerX) * 0.55;
    const ctrlY = baseY - (baseY - mid.y) * 0.55;

    // Subtle thermal shimmer vibration when overheating above 102°C
    const jitterX = overheated && !active ? (Math.random() - 0.5) * 2.5 : 0;

    ctx.save();
    ctx.lineCap = "round";

    // High-expansion copper layer shifts warmer as temperature climbs
    ctx.strokeStyle = overheated ? "#ff4d6d" : "#ff9a3c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(centerX - 4, baseY);
    ctx.quadraticCurveTo(ctrlX - 4 + jitterX, ctrlY, tip.x - 4 + jitterX, tip.y);
    ctx.stroke();

    // Low-expansion invar/steel layer
    ctx.strokeStyle = matched || active ? "#7fffc4" : "#8ec5ff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(centerX + 4, baseY);
    ctx.quadraticCurveTo(ctrlX + 4 + jitterX, ctrlY, tip.x + 4 + jitterX, tip.y);
    ctx.stroke();

    // Live strip tip sensor head colored by thermal state
    const tipColor = active || matched
      ? "#00ff88"
      : overheated
        ? "#ff3b5c"
        : state.currentTemperature < 45
          ? "#00e5ff"
          : "#ffd500";
    ctx.shadowColor = tipColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = tipColor;
    ctx.beginPath();
    ctx.arc(tip.x + jitterX, tip.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Electrical arc bridges strip tip to contact terminal when matched or activated
    if (matched || active) {
      drawLightningArc(tip.x, tip.y, contactTip.x, contactTip.y, "#00ff88");
    }

    // Strip clamp collar
    ctx.fillStyle = "#2b4266";
    ctx.fillRect(centerX - 24, baseY - 14, 48, 24);
    ctx.strokeStyle = "#5b80b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 24, baseY - 14, 48, 24);

    // 5. Left Temperature Meter & Right Lab Telemetry Panel
    drawPhase3TemperatureMeter(cfg, matched, overheated);
    drawPhase3CircuitStatusPanel(cfg, matched, overheated, active);

    drawSparks();
  }

  function drawPhase3HeatingSystem(centerX, matched, overheated, active) {
    const fy = GAME_META.floorY;
    const heatNorm = Math.max(0, Math.min(1, (state.currentTemperature - 20) / 110));

    // Heavy induction furnace housing
    ctx.fillStyle = "#16243b";
    ctx.fillRect(centerX - 124, fy - 66, 248, 66);
    ctx.strokeStyle = overheated ? "#ff3b5c" : matched || active ? "#00ff88" : "#35517a";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(centerX - 124, fy - 66, 248, 66);

    // Radiant heat aura rising from burner coils
    const auraColor = active || matched
      ? "rgba(0, 255, 136, 0.28)"
      : overheated
        ? "rgba(255, 59, 92, 0.36)"
        : `rgba(255, 123, 0, ${0.08 + heatNorm * 0.32})`;
    const rad = ctx.createRadialGradient(centerX, fy - 66, 10, centerX, fy - 110, 145);
    rad.addColorStop(0, auraColor);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(centerX - 150, fy - 240, 300, 180);

    // Animated heating coil bars inside furnace grille
    for (let i = 0; i < 6; i++) {
      const cx = centerX - 88 + i * 32;
      const flicker = 0.75 + Math.sin(state.elapsedTime * 8 + i) * 0.25;
      ctx.fillStyle = overheated
        ? `rgba(255, 59, 92, ${0.4 + heatNorm * 0.6 * flicker})`
        : `rgba(255, 135, 30, ${0.22 + heatNorm * 0.75 * flicker})`;
      ctx.fillRect(cx, fy - 52, 20, 14);
    }

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("THERMAL LAB 03 · INDUCTION HEATER", centerX - 112, fy - 16);
  }

  function drawPhase3CircuitConnection(contactTip, matched, overheated, active) {
    const relayX = 910;
    const relayY = 235;
    const busColor = active
      ? "#00ff88"
      : matched
        ? "#00ffaa"
        : overheated
          ? "#ff3b5c"
          : "#ff7b00";

    // Circuit busbar conduit connecting target contact terminal to lab power node
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1b2b44";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(contactTip.x, contactTip.y);
    ctx.lineTo(820, contactTip.y);
    ctx.lineTo(820, relayY + 40);
    ctx.lineTo(relayX, relayY + 40);
    ctx.stroke();

    ctx.strokeStyle = active || matched ? busColor : "#122238";
    ctx.shadowColor = busColor;
    ctx.shadowBlur = active ? 22 : matched ? 12 : 0;
    ctx.lineWidth = active ? 6 : 4;
    ctx.stroke();
    ctx.restore();

    // Target contact terminal ring at 100°C bend position
    const pulse = 13 + Math.sin(state.elapsedTime * 5) * 2.5;
    ctx.save();
    ctx.strokeStyle = active || matched ? "#00ff88" : overheated ? "#ff3b5c" : "#ffd500";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(contactTip.x, contactTip.y, pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = active || matched ? "#00ff88" : "#16243b";
    ctx.beginPath();
    ctx.arc(contactTip.x, contactTip.y, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = active || matched ? "#00ff88" : "#ffd500";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.fillText("100°C CONTACT", contactTip.x - 42, contactTip.y - 22);
    ctx.restore();

    // High-voltage relay box & glowing target indicator dome
    ctx.fillStyle = "#142136";
    ctx.fillRect(relayX, relayY, 130, 88);
    ctx.strokeStyle = busColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(relayX, relayY, 130, 88);

    ctx.save();
    ctx.shadowColor = busColor;
    ctx.shadowBlur = active || matched ? 24 : 10;
    ctx.fillStyle = busColor;
    ctx.beginPath();
    ctx.arc(relayX + 65, relayY - 14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("CIRCUIT RELAY", relayX + 20, relayY + 28);
    ctx.fillStyle = busColor;
    ctx.fillText(
      active ? "ENERGIZED!" : matched ? "READY (SPACE)" : overheated ? "OVERHEATED" : "INACTIVE",
      relayX + 18,
      relayY + 56
    );

    if (active) {
      drawLightningArc(contactTip.x, contactTip.y, 820, contactTip.y, "#00ff88");
      drawLightningArc(820, relayY + 40, relayX + 10, relayY + 40, "#00e5ff");
    }
  }

  function drawPhase3TemperatureMeter(cfg, matched, overheated) {
    const x = 110;
    const y = 175;
    const w = 195;
    const h = 275;

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = matched ? "#00ff88" : overheated ? "#ff3b5c" : "#2b4469";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("HEAT THRESHOLD METER", x + 14, y + 24);

    const tempColor = matched ? "#00ff88" : overheated ? "#ff3b5c" : state.currentTemperature >= 55 ? "#ff9a3c" : "#00e5ff";
    ctx.fillStyle = tempColor;
    ctx.font = "bold 28px Consolas, monospace";
    ctx.fillText(`${state.currentTemperature.toFixed(1)}°C`, x + 14, y + 60);

    const gx = x + 26;
    const gy = y + 84;
    const gh = 165;
    ctx.fillStyle = "#121f36";
    ctx.fillRect(gx, gy, 24, gh);
    ctx.strokeStyle = "#334f7a";
    ctx.strokeRect(gx, gy, 24, gh);

    const span = cfg.maxTemp - cfg.minTemp;
    const ratio = Math.max(0, Math.min(1, (state.currentTemperature - cfg.minTemp) / span));
    const fillH = gh * ratio;
    const grad = ctx.createLinearGradient(0, gy + gh, 0, gy);
    grad.addColorStop(0, "#00e5ff");
    grad.addColorStop(0.6, "#ff7b00");
    grad.addColorStop(0.75, "#00ff88");
    grad.addColorStop(1, "#ff3b5c");
    ctx.fillStyle = grad;
    ctx.fillRect(gx + 3, gy + gh - fillH, 18, fillH);

    // Highlighted 98°C–102°C green zone on vertical lab thermometer
    const minY = gy + gh * (1 - (cfg.matchMinTemp - cfg.minTemp) / span);
    const maxY = gy + gh * (1 - (cfg.matchMaxTemp - cfg.minTemp) / span);
    const pinY = gy + gh * (1 - (cfg.targetTemp - cfg.minTemp) / span);

    ctx.fillStyle = "rgba(0, 255, 136, 0.3)";
    ctx.fillRect(gx - 3, maxY, 30, Math.max(4, minY - maxY));
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 6, pinY);
    ctx.lineTo(gx + 30, pinY);
    ctx.stroke();

    ctx.fillStyle = "#ff4d6d";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("135°C MAX", gx + 38, gy + 12);
    ctx.fillStyle = "#00ff88";
    ctx.fillText("100°C (98–102)", gx + 38, pinY + 4);
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("25°C START", gx + 38, gy + gh - 16);
  }

  function drawPhase3CircuitStatusPanel(cfg, matched, overheated, active) {
    const x = 910;
    const y = 342;
    const w = 185;
    const h = 112;

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = active || matched ? "#00ff88" : overheated ? "#ff3b5c" : "#2b4469";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("STRIP & PROGRESS", x + 14, y + 22);

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 16px Consolas, monospace";
    ctx.fillText(`ANGLE: ${state.stripAngle.toFixed(1)}°`, x + 14, y + 48);

    ctx.fillStyle = "#ffd500";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.fillText(`TARGET: ${cfg.targetTemp}°C`, x + 14, y + 72);

    ctx.fillStyle = "#e8f1ff";
    ctx.fillText(`PROGRESS: ${getPhase3ProgressPercent()}%`, x + 14, y + 94);
  }

  // Renders Phase 2's dedicated Calibration Bay 02 industrial puzzle room
  function drawPhase2Scene(W, H) {
    drawSubstationBackground(W, H);
    drawMetalWallsAndFloor(W, H);

    const cfg = PHASE_REGISTRY["1-2"];
    const centerX = 600;
    const baseY = GAME_META.floorY - 58;
    const matched = isPhase2AngleMatched();
    const active = state.circuitActivated;

    // 1. Cryo-Cooling (Left) & Thermal-Heating (Right) manifold pipes feeding center rig
    drawPhase2ManifoldPipes(centerX, baseY, matched, active);

    // 2. Central Calibration Pedestal
    ctx.fillStyle = "#16243b";
    ctx.fillRect(centerX - 110, GAME_META.floorY - 58, 220, 58);
    ctx.strokeStyle = "#35517a";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 110, GAME_META.floorY - 58, 220, 58);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("CENTRAL CALIBRATION RIG · BAY 02", centerX - 104, GAME_META.floorY - 22);

    // 3. Large Protractor Dial & Target Sector Arc behind the central strip
    const dialRadius = 212;
    ctx.save();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, baseY, dialRadius, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();

    // Target angular sector wedge (27.5° to 32.5° measured clockwise from vertical -PI/2)
    const startRad = -Math.PI / 2 + (cfg.matchMinAngle * Math.PI) / 180;
    const endRad = -Math.PI / 2 + (cfg.matchMaxAngle * Math.PI) / 180;
    ctx.fillStyle = matched || active ? "rgba(0, 255, 136, 0.22)" : "rgba(0, 255, 136, 0.11)";
    ctx.beginPath();
    ctx.moveTo(centerX, baseY);
    ctx.arc(centerX, baseY, dialRadius, startRad, endRad);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, baseY, dialRadius, startRad, endRad);
    ctx.stroke();

    // Degree tick marks (-30° to +50°)
    for (let deg = -30; deg <= 50; deg += 10) {
      const a = -Math.PI / 2 + (deg * Math.PI) / 180;
      const r1 = dialRadius - 10;
      const r2 = dialRadius + 6;
      ctx.strokeStyle = deg === 0 ? "#00e5ff" : deg === 30 ? "#00ff88" : "#3a5680";
      ctx.lineWidth = deg === 0 || deg === 30 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(a) * r1, baseY + Math.sin(a) * r1);
      ctx.lineTo(centerX + Math.cos(a) * r2, baseY + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Visual Target Position Silhouette & Reticle at 30.0°
    const targetTip = getPhase2StripTip(centerX, baseY, cfg.targetAngle);
    const targetCtrl = getPhase2StripTip(centerX, baseY, cfg.targetAngle * 0.42);
    const targetCtrlX = centerX + (targetCtrl.x - centerX) * 0.55;
    const targetCtrlY = baseY - (baseY - targetCtrl.y) * 0.55;

    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = matched || active ? "#00ff88" : "rgba(0, 255, 136, 0.65)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX, baseY);
    ctx.quadraticCurveTo(targetCtrlX, targetCtrlY, targetTip.x, targetTip.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pulsing target lock ring at target tip
    const pulse = 13 + Math.sin(state.elapsedTime * 5) * 2.5;
    ctx.strokeStyle = matched || active ? "#00ff88" : "#ffd500";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(targetTip.x, targetTip.y, pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#00ff88";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.fillText(`TARGET: ${cfg.targetAngle.toFixed(1)}°`, targetTip.x + 20, targetTip.y - 4);
    ctx.restore();

    // 5. Central Bending Bimetallic Strip (Copper/Orange left + Invar/Blue right)
    const tip = getPhase2StripTip(centerX, baseY, state.stripAngle);
    const mid = getPhase2StripTip(centerX, baseY, state.stripAngle * 0.4);
    const ctrlX = centerX + (mid.x - centerX) * 0.55;
    const ctrlY = baseY - (baseY - mid.y) * 0.55;

    ctx.save();
    ctx.lineCap = "round";

    // High-expansion copper layer
    ctx.strokeStyle = "#ff9a3c";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(centerX - 4, baseY);
    ctx.quadraticCurveTo(ctrlX - 4, ctrlY, tip.x - 4, tip.y);
    ctx.stroke();

    // Low-expansion invar/steel layer
    ctx.strokeStyle = "#8ec5ff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(centerX + 4, baseY);
    ctx.quadraticCurveTo(ctrlX + 4, ctrlY, tip.x + 4, tip.y);
    ctx.stroke();

    // Live glowing sensor head at strip tip
    const tipColor = active || matched ? "#00ff88" : state.currentTemperature < 25 ? "#00e5ff" : "#ffd500";
    ctx.shadowColor = tipColor;
    ctx.shadowBlur = 16;
    ctx.fillStyle = tipColor;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Laser alignment arc when inside target range or activated
    if (matched || active) {
      drawLightningArc(tip.x, tip.y, targetTip.x, targetTip.y, "#00ff88");
    }

    // Clamp chuck over strip base
    ctx.fillStyle = "#2b4266";
    ctx.fillRect(centerX - 24, baseY - 14, 48, 24);
    ctx.strokeStyle = "#5b80b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 24, baseY - 14, 48, 24);

    // 6. Left Temperature Indicator Column & Right Bending Telemetry Display
    drawPhase2TemperatureIndicator(cfg);
    drawPhase2AnglePanel(cfg, matched, active);

    // 7. Sparks & Vapor Particles
    drawSparks();
  }

  function drawPhase2ManifoldPipes(centerX, baseY, matched, active) {
    // Left cooling manifold (icy neon blue)
    ctx.save();
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#182942";
    ctx.beginPath();
    ctx.moveTo(180, 140);
    ctx.lineTo(440, 140);
    ctx.lineTo(centerX - 75, baseY + 20);
    ctx.stroke();

    ctx.strokeStyle = state.currentTemperature < 25 ? "#00e5ff" : "rgba(0, 229, 255, 0.35)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Right heating manifold (warm neon orange -> green when locked)
    ctx.strokeStyle = "#182942";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(1020, 140);
    ctx.lineTo(760, 140);
    ctx.lineTo(centerX + 75, baseY + 20);
    ctx.stroke();

    ctx.strokeStyle = active || matched ? "#00ff88" : state.currentTemperature > 25 ? "#ff7b00" : "rgba(255, 123, 0, 0.35)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawPhase2TemperatureIndicator(cfg) {
    const x = 110;
    const y = 175;
    const w = 185;
    const h = 275;

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#2b4469";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("THERMAL INDICATOR", x + 16, y + 24);

    // Digital temp readout
    const tempColor =
      isPhase2AngleMatched() ? "#00ff88" : state.currentTemperature < 25 ? "#00e5ff" : "#ff9a3c";
    ctx.fillStyle = tempColor;
    ctx.font = "bold 28px Consolas, monospace";
    ctx.fillText(`${state.currentTemperature.toFixed(1)}°C`, x + 16, y + 60);

    // Vertical thermometer bar (-10°C to 110°C)
    const gx = x + 28;
    const gy = y + 84;
    const gh = 165;
    ctx.fillStyle = "#121f36";
    ctx.fillRect(gx, gy, 24, gh);
    ctx.strokeStyle = "#334f7a";
    ctx.strokeRect(gx, gy, 24, gh);

    const ratio = Math.max(0, Math.min(1, (state.currentTemperature - cfg.minTemp) / (cfg.maxTemp - cfg.minTemp)));
    const fillH = gh * ratio;
    const grad = ctx.createLinearGradient(0, gy + gh, 0, gy);
    grad.addColorStop(0, "#00e5ff");
    grad.addColorStop(0.55, "#ff7b00");
    grad.addColorStop(1, "#ff3b5c");
    ctx.fillStyle = grad;
    ctx.fillRect(gx + 3, gy + gh - fillH, 18, fillH);

    // Neutral (25°C) and Target-Temp (75°C) tick labels
    const neutralY = gy + gh * (1 - (25 - cfg.minTemp) / (cfg.maxTemp - cfg.minTemp));
    const targetY = gy + gh * (1 - (75 - cfg.minTemp) / (cfg.maxTemp - cfg.minTemp));

    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 5, neutralY);
    ctx.lineTo(gx + 29, neutralY);
    ctx.stroke();

    ctx.strokeStyle = "#00ff88";
    ctx.beginPath();
    ctx.moveTo(gx - 5, targetY);
    ctx.lineTo(gx + 29, targetY);
    ctx.stroke();

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("110°C MAX", gx + 36, gy + 10);
    ctx.fillStyle = "#00ff88";
    ctx.fillText("75°C (30°)", gx + 36, targetY + 4);
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("25°C (0°)", gx + 36, neutralY + 4);
    ctx.fillStyle = "#8ea5c8";
    ctx.fillText("-10°C COOL", gx + 36, gy + gh);
  }

  function drawPhase2AnglePanel(cfg, matched, active) {
    const x = 900;
    const y = 175;
    const w = 195;
    const h = 210;

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = active || matched ? "#00ff88" : state.incorrectFlashTimer > 0 ? "#ff3b5c" : "#2b4469";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("BENDING TELEMETRY", x + 16, y + 24);

    ctx.fillStyle = active || matched ? "#00ff88" : "#00e5ff";
    ctx.font = "bold 28px Consolas, monospace";
    ctx.fillText(`${state.stripAngle.toFixed(1)}°`, x + 16, y + 60);

    ctx.fillStyle = "#ffd500";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.fillText(`TARGET: ${cfg.targetAngle.toFixed(1)}°`, x + 16, y + 88);
    ctx.fillStyle = "#8ea5c8";
    ctx.fillText(`SAFE: ${cfg.matchMinAngle}°–${cfg.matchMaxAngle}°`, x + 16, y + 108);

    const pct = getPhase2ProgressPercent();
    ctx.fillStyle = "#e8f1ff";
    ctx.fillText(`PROGRESS: ${pct}%`, x + 16, y + 138);

    // Status pill inside world panel
    const statusColor = active || matched ? "#00ff88" : state.incorrectFlashTimer > 0 ? "#ff3b5c" : "#ff9a3c";
    const statusText = active
      ? "SUCCESS!"
      : state.incorrectFlashTimer > 0
        ? "ADJUST TEMP"
        : matched
          ? "PRESS SPACE"
          : "BEND STRIP";
    ctx.fillStyle = "#101b2e";
    ctx.fillRect(x + 16, y + 156, w - 32, 34);
    ctx.strokeStyle = statusColor;
    ctx.strokeRect(x + 16, y + 156, w - 32, 34);
    ctx.fillStyle = statusColor;
    ctx.fillText(statusText, x + 28, y + 177);
  }

  function drawSubstationBackground(W, H) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#070c16");
    bgGrad.addColorStop(0.65, "#0d1626");
    bgGrad.addColorStop(1, "#09101c");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle blueprint technical grid
    ctx.strokeStyle = "rgba(0, 229, 255, 0.045)";
    ctx.lineWidth = 1;
    for (let x = 48; x < W - 48; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x, GAME_META.floorY);
      ctx.stroke();
    }
    for (let y = 60; y < GAME_META.floorY; y += 48) {
      ctx.beginPath();
      ctx.moveTo(48, y);
      ctx.lineTo(W - 48, y);
      ctx.stroke();
    }

    // Structural vertical steel support columns
    const pillarXs = [140, 415, 760, 1045];
    for (const px of pillarXs) {
      ctx.fillStyle = "#101b2e";
      ctx.fillRect(px, 40, 28, GAME_META.floorY - 40);
      ctx.strokeStyle = "#1d2f4d";
      ctx.strokeRect(px, 40, 28, GAME_META.floorY - 40);

      const glow = ctx.createRadialGradient(px + 14, 52, 4, px + 14, 95, 130);
      glow.addColorStop(0, "rgba(0, 229, 255, 0.14)");
      glow.addColorStop(1, "rgba(0, 229, 255, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(px - 110, 40, 248, 220);

      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(px - 4, 42, 36, 4);
    }

    if (state.activePhaseKey === "1-1") {
      drawWallVent(320, 175, 72, 92);
      drawWallVent(795, 175, 72, 92);
    }

    ctx.fillStyle = "#121e33";
    ctx.fillRect(0, 0, W, 42);
    ctx.strokeStyle = "#294063";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.lineTo(W, 42);
    ctx.stroke();
  }

  function drawWallVent(x, y, w, h) {
    ctx.fillStyle = "#0a111d";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#223552";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    for (let ly = y + 12; ly < y + h - 8; ly += 12) {
      ctx.fillStyle = "#182740";
      ctx.fillRect(x + 8, ly, w - 16, 5);
    }
  }

  function drawMetalWallsAndFloor(W, H) {
    const wt = GAME_META.wallThickness;
    const fy = GAME_META.floorY;

    for (const wx of [0, W - wt]) {
      const wallGrad = ctx.createLinearGradient(wx, 0, wx + wt, 0);
      wallGrad.addColorStop(0, "#152236");
      wallGrad.addColorStop(0.5, "#1f304b");
      wallGrad.addColorStop(1, "#101a2a");
      ctx.fillStyle = wallGrad;
      ctx.fillRect(wx, 0, wt, H);

      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, fy - 76, wt, 76);
      ctx.clip();
      ctx.fillStyle = "#182232";
      ctx.fillRect(wx, fy - 76, wt, 76);
      ctx.fillStyle = "#ffd500";
      for (let sy = fy - 90; sy < fy + 30; sy += 20) {
        ctx.beginPath();
        ctx.moveTo(wx, sy);
        ctx.lineTo(wx + wt, sy + 14);
        ctx.lineTo(wx + wt, sy + 24);
        ctx.lineTo(wx, sy + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    const floorGrad = ctx.createLinearGradient(0, fy, 0, H);
    floorGrad.addColorStop(0, "#1d2c44");
    floorGrad.addColorStop(0.15, "#131e31");
    floorGrad.addColorStop(1, "#090f1a");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, fy, W, H - fy);

    ctx.fillStyle = state.circuitActivated ? "#00ff88" : "#00e5ff";
    ctx.fillRect(wt, fy, W - wt * 2, 2);

    ctx.strokeStyle = "#253958";
    ctx.lineWidth = 1.5;
    for (let x = wt; x < W - wt; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, fy + 2);
      ctx.lineTo(x, H);
      ctx.stroke();

      ctx.fillStyle = "#344e75";
      ctx.beginPath();
      ctx.arc(x + 12, fy + 16, 2.5, 0, Math.PI * 2);
      ctx.arc(x + 84, fy + 16, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function getConduitPoint(t) {
    const waypoints = [
      { x: 230, y: 370 },
      { x: 230, y: 120 },
      { x: 590, y: 120 },
      { x: 590, y: 310 },
      { x: 648, y: 310 },
      { x: 648, y: 120 },
      { x: 950, y: 120 },
      { x: 950, y: 315 }
    ];

    const segLengths = [];
    let totalLen = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const dx = waypoints[i + 1].x - waypoints[i].x;
      const dy = waypoints[i + 1].y - waypoints[i].y;
      const len = Math.hypot(dx, dy);
      segLengths.push(len);
      totalLen += len;
    }

    let targetDist = t * totalLen;
    for (let i = 0; i < segLengths.length; i++) {
      if (targetDist <= segLengths[i]) {
        const ratio = targetDist / segLengths[i];
        return {
          x: waypoints[i].x + (waypoints[i + 1].x - waypoints[i].x) * ratio,
          y: waypoints[i].y + (waypoints[i + 1].y - waypoints[i].y) * ratio
        };
      }
      targetDist -= segLengths[i];
    }
    return waypoints[waypoints.length - 1];
  }

  function drawPlasmaConduitNetwork() {
    const pts = [
      { x: 230, y: 370 },
      { x: 230, y: 120 },
      { x: 590, y: 120 },
      { x: 590, y: 310 },
      { x: 648, y: 310 },
      { x: 648, y: 120 },
      { x: 950, y: 120 },
      { x: 950, y: 315 }
    ];

    const plasmaColor = state.circuitActivated
      ? "#00ff88"
      : isTemperatureMatched()
        ? "#00ffaa"
        : state.currentTemperature > 60
          ? "#ff9a3c"
          : "#00e5ff";

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1b2b44";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = "#081423";
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.shadowColor = plasmaColor;
    ctx.shadowBlur = state.circuitActivated ? 22 : 12;
    ctx.strokeStyle = plasmaColor;
    ctx.lineWidth = state.circuitActivated ? 6 : 4;
    ctx.stroke();
    ctx.restore();

    for (const p of pts) {
      ctx.fillStyle = "#2b4266";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#486899";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    for (const node of state.plasmaNodes) {
      const pos = getConduitPoint(node.progress);
      ctx.save();
      ctx.shadowColor = plasmaColor;
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawWallTemperaturePanel() {
    const x = 478;
    const y = 152;
    const w = 236;
    const h = 112;
    const matched = isTemperatureMatched();

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = matched ? "#00ff88" : "#2b4469";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#8ea5c8";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("THERMAL TELEMETRY PANEL", x + 14, y + 20);

    ctx.fillStyle = matched ? "#00ff88" : state.currentTemperature > 77 ? "#ff4d6d" : "#00e5ff";
    ctx.font = "bold 30px Consolas, monospace";
    ctx.fillText(`${state.currentTemperature.toFixed(1)}°C`, x + 14, y + 58);

    ctx.fillStyle = "#ffd500";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.fillText("REQ: 75°C (73–77°C)", x + 14, y + 80);

    ctx.fillStyle = matched ? "#00ff88" : "#ff9a3c";
    ctx.fillText(matched ? "STATUS: MATCHED" : "STATUS: ADJUSTING", x + 14, y + 98);

    const gx = x + w - 34;
    const gy = y + 18;
    const gh = 78;
    ctx.fillStyle = "#101c30";
    ctx.fillRect(gx, gy, 16, gh);
    const fillRatio = Math.max(0, Math.min(1, state.currentTemperature / 120));
    const fillH = gh * fillRatio;
    ctx.fillStyle = matched ? "#00ff88" : "#ff7b00";
    ctx.fillRect(gx + 2, gy + gh - fillH, 12, fillH);

    const targetY = gy + gh * (1 - 75 / 120);
    ctx.strokeStyle = "#ffd500";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 4, targetY);
    ctx.lineTo(gx + 20, targetY);
    ctx.stroke();
  }

  function drawControlPanelStation() {
    const st = stations.controlPanel;
    const x = st.x;
    const y = st.y;

    ctx.fillStyle = "#16243b";
    ctx.fillRect(x, y + 24, st.width, st.height - 24);
    ctx.strokeStyle = "#334f7a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + 24, st.width, st.height - 24);

    ctx.fillStyle = "#0b1424";
    ctx.fillRect(x + 8, y, st.width - 16, 48);
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 8, y, st.width - 16, 48);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 12, y + 4, st.width - 24, 40);
    ctx.clip();
    ctx.strokeStyle = state.circuitActivated ? "#00ff88" : "#00e5ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let sx = 0; sx <= st.width - 24; sx += 4) {
      const waveY =
        y + 24 + Math.sin(sx * 0.16 + state.elapsedTime * 5) * (state.circuitActivated ? 12 : 7);
      if (sx === 0) ctx.moveTo(x + 12 + sx, waveY);
      else ctx.lineTo(x + 12 + sx, waveY);
    }
    ctx.stroke();
    ctx.restore();

    const ledColors = ["#00e5ff", "#ffd500", isTemperatureMatched() ? "#00ff88" : "#ff7b00"];
    ledColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + 24 + i * 28, y + 66, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#95add1";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.fillText("CONTROL PANEL", x + 16, y + 96);
  }

  function drawBimetallicStripAssembly() {
    const st = stations.bimetallicStrip;
    const baseX = 588;
    const baseY = GAME_META.floorY - 12;

    ctx.fillStyle = "#18263d";
    ctx.fillRect(st.x, GAME_META.floorY - 34, st.width, 34);
    ctx.strokeStyle = "#35517a";
    ctx.lineWidth = 2;
    ctx.strokeRect(st.x, GAME_META.floorY - 34, st.width, 34);

    const coilX = 648;
    const coilY = GAME_META.floorY - 155;
    const heatNorm = Math.max(0, Math.min(1, (state.currentTemperature - 20) / 85));
    const coilGlow = isTemperatureMatched()
      ? "rgba(0, 255, 136, 0.36)"
      : `rgba(255, 123, 0, ${0.12 + heatNorm * 0.35})`;

    const rad = ctx.createRadialGradient(coilX, coilY + 42, 8, coilX, coilY + 42, 72);
    rad.addColorStop(0, coilGlow);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(coilX - 75, coilY - 30, 150, 150);

    for (let cy = coilY; cy < coilY + 86; cy += 14) {
      ctx.fillStyle = "#ff7b00";
      ctx.fillRect(coilX - 14, cy, 28, 7);
      ctx.fillStyle = "#ffd500";
      ctx.fillRect(coilX - 10, cy + 2, 20, 2);
    }

    ctx.save();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(baseX, baseY - 22, 92, -Math.PI * 0.72, -Math.PI * 0.15);
    ctx.stroke();
    ctx.restore();

    const bendOffset = (state.stripAngle / 60) * 62;
    const tipX = baseX + bendOffset;
    const tipY = baseY - 138 + Math.abs(bendOffset) * 0.18;
    const ctrlX = baseX + bendOffset * 0.35;
    const ctrlY = baseY - 78;

    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ff9a3c";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(baseX - 3, baseY - 24);
    ctx.quadraticCurveTo(ctrlX - 3, ctrlY, tipX - 3, tipY);
    ctx.stroke();

    ctx.strokeStyle = "#8ec5ff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(baseX + 3, baseY - 24);
    ctx.quadraticCurveTo(ctrlX + 3, ctrlY, tipX + 3, tipY);
    ctx.stroke();

    ctx.shadowColor = isTemperatureMatched() ? "#00ff88" : "#ff7b00";
    ctx.shadowBlur = 14;
    ctx.fillStyle = isTemperatureMatched() ? "#00ff88" : "#ffd500";
    ctx.beginPath();
    ctx.arc(tipX, tipY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#2b4266";
    ctx.fillRect(baseX - 18, baseY - 36, 36, 22);
    ctx.strokeStyle = "#5b80b8";
    ctx.strokeRect(baseX - 18, baseY - 36, 36, 22);

    ctx.fillStyle = "#e8f1ff";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText(`STRIP: ${state.stripAngle.toFixed(1)}°`, st.x + 12, GAME_META.floorY - 12);
  }

  function drawCircuitLatchAssembly() {
    const st = stations.circuitLatch;
    const x = st.x;
    const y = st.y;
    const matched = isTemperatureMatched();
    const active = state.circuitActivated;
    const errorFlash = state.incorrectFlashTimer > 0;

    ctx.fillStyle = "#162338";
    ctx.fillRect(x, y + 30, st.width, st.height - 30);
    ctx.strokeStyle = active || matched ? "#00ff88" : errorFlash ? "#ff3b5c" : "#385680";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y + 30, st.width, st.height - 30);

    const beaconX = x + st.width / 2;
    const beaconY = y + 18;
    const beaconColor = active || matched ? "#00ff88" : errorFlash ? "#ff3b5c" : "#ff7b00";

    ctx.save();
    ctx.shadowColor = beaconColor;
    ctx.shadowBlur = active || matched ? 26 : 14;
    ctx.fillStyle = beaconColor;
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const jawGap = active ? 2 : 16;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(x + 28, y + 74, 34, 14);
    ctx.fillRect(x + 28, y + 74 + 14 + jawGap, 34, 14);

    ctx.fillStyle = active ? "#00ff88" : "#7fa3d4";
    const barX = active ? x + 56 : x + 78;
    ctx.fillRect(barX, y + 76, 32, 26);

    if (active) {
      drawLightningArc(x + 30, y + 86, x + 102, y + 86, "#00ff88");
      drawLightningArc(beaconX, beaconY, 950, 120, "#00e5ff");
    }

    ctx.fillStyle = "#0b1322";
    ctx.fillRect(x + 12, y + 128, st.width - 24, 36);
    ctx.fillStyle = beaconColor;
    ctx.font = "bold 11px Consolas, monospace";
    const plaqueText = active
      ? "CIRCUIT ONLINE"
      : errorFlash
        ? "TEMP ERROR!"
        : matched
          ? "PRESS SPACE"
          : "LATCH LOCKED";
    ctx.fillText(plaqueText, x + 22, y + 150);
  }

  function drawLightningArc(x1, y1, x2, y2, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segments = 6;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const px = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 14;
      const py = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 14;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayerCharacter() {
    const p = state.player;
    const cx = p.x + p.width / 2;
    const bob = p.isMoving ? Math.abs(Math.sin(p.walkCycle)) * 3.5 : Math.sin(state.elapsedTime * 2.5) * 1.2;
    const legSwing = p.isMoving ? Math.sin(p.walkCycle) * 8 : 0;

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, GAME_META.floorY + 2, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, p.y + p.height - bob);

    ctx.strokeStyle = "#223452";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-7, -28);
    ctx.lineTo(-7 - legSwing, -3);
    ctx.moveTo(7, -28);
    ctx.lineTo(7 + legSwing, -3);
    ctx.stroke();

    ctx.fillStyle = "#ff7b00";
    ctx.fillRect(-13 - legSwing, -7, 12, 6);
    ctx.fillRect(1 + legSwing, -7, 12, 6);

    ctx.fillStyle = "#1c2d4a";
    ctx.fillRect(-15, -58, 30, 32);
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-15, -58, 30, 32);

    ctx.fillStyle = "#ffd500";
    ctx.fillRect(-15, -45, 30, 5);

    ctx.strokeStyle = "#2f4973";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(p.facing * 6, -52);
    ctx.lineTo(p.facing * 14 - legSwing * 0.4, -32);
    ctx.stroke();

    ctx.fillStyle = "#23395d";
    ctx.beginPath();
    ctx.arc(0, -70, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#486b9e";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#00e5ff";
    const visorX = p.facing > 0 ? 1 : -12;
    ctx.fillRect(visorX, -75, 11, 7);
    ctx.restore();

    ctx.restore();
  }

  function drawSparks() {
    for (const s of state.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawProximityPrompt() {
    const st = state.player.nearbyStation;
    if (!st || state.mode !== "PLAYING") return;

    const px = state.player.x + state.player.width / 2;
    const py = state.player.y - 16;

    const label =
      st.id === "circuitLatch" && isTemperatureMatched()
        ? "[SPACE] Activate  ·  [E] Scan"
        : "[E] Inspect";

    ctx.font = "bold 12px Consolas, monospace";
    const textW = ctx.measureText(label).width;
    const boxW = textW + 20;

    ctx.fillStyle = "rgba(8, 14, 24, 0.9)";
    ctx.fillRect(px - boxW / 2, py - 24, boxW, 24);
    ctx.strokeStyle = "#ffd500";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px - boxW / 2, py - 24, boxW, 24);

    ctx.fillStyle = "#ffd500";
    ctx.fillText(label, px - textW / 2, py - 8);
  }

  // Boot the engine once the DOM is ready
  window.addEventListener("DOMContentLoaded", initGame);
})();
