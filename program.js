/* =====================================================================
   THE PROGRAM  —  edit everything here, nothing else needed.
   ---------------------------------------------------------------------
   4-day Upper/Lower split, run in this order each week:
       Upper A  →  Lower A  →  Upper B  →  Lower B
   Exercises stay fixed so she can chase the same numbers and get
   stronger (progressive overload). To swap an exercise, just change
   the "name". To change volume, edit "sets" / "reps".

   rest  = suggested rest in seconds (used by the built-in timer)
   note  = optional cue shown under the exercise (or leave "")
   ===================================================================== */

const PROGRAM = {
  name: "Upper / Lower",
  owner: "Stacey",   // shown on the home screen — change to whatever you like

  days: [
    {
      id: "upperA",
      label: "Upper A",
      accent: "#6ea8ff",
      focus: "Push focus",
      exercises: [
        { name: "Barbell Bench Press",      sets: 4, reps: "5–8",   rest: 150, note: "Leave 1–2 reps in the tank." },
        { name: "Chest-Supported Row",      sets: 4, reps: "8–12",  rest: 120, note: "Squeeze shoulder blades." },
        { name: "Seated DB Shoulder Press", sets: 3, reps: "8–12",  rest: 120, note: "" },
        { name: "Lat Pulldown",             sets: 3, reps: "10–12", rest: 90,  note: "Drive elbows down." },
        { name: "DB Lateral Raise",         sets: 3, reps: "12–20", rest: 60,  note: "Lead with the pinkies." },
        { name: "Cable Rope Triceps",       sets: 3, reps: "12–15", rest: 60,  note: "" },
        { name: "DB Bicep Curl",            sets: 3, reps: "10–15", rest: 60,  note: "" }
      ]
    },
    {
      id: "lowerA",
      label: "Lower A",
      accent: "#ffb26e",
      focus: "Quad + glute focus",
      exercises: [
        { name: "Barbell Back Squat",       sets: 4, reps: "5–8",   rest: 180, note: "Brace hard, sit between hips." },
        { name: "Romanian Deadlift",        sets: 3, reps: "8–12",  rest: 150, note: "Feel the hamstring stretch." },
        { name: "Barbell Hip Thrust",       sets: 3, reps: "8–12",  rest: 120, note: "Chin tucked, full lockout." },
        { name: "Walking Lunge",            sets: 3, reps: "10–12", rest: 90,  note: "Per leg." },
        { name: "Seated Leg Curl",          sets: 3, reps: "12–15", rest: 75,  note: "" },
        { name: "Standing Calf Raise",      sets: 4, reps: "12–20", rest: 60,  note: "Pause at the top." },
        { name: "Hip Abduction Machine",    sets: 3, reps: "15–20", rest: 60,  note: "Squeeze at the top." }
      ]
    },
    {
      id: "upperB",
      label: "Upper B",
      accent: "#8b6eff",
      focus: "Pull focus",
      exercises: [
        { name: "Weighted / Assisted Pull-Up", sets: 4, reps: "6–10",  rest: 150, note: "Full hang each rep." },
        { name: "Incline DB Press",             sets: 4, reps: "8–12",  rest: 120, note: "" },
        { name: "Seated Cable Row",             sets: 3, reps: "10–12", rest: 120, note: "" },
        { name: "Machine / DB Shoulder Press",  sets: 3, reps: "10–12", rest: 90,  note: "" },
        { name: "Cable Lateral Raise",          sets: 3, reps: "15–20", rest: 60,  note: "" },
        { name: "EZ-Bar Curl",                  sets: 3, reps: "10–12", rest: 60,  note: "" },
        { name: "Overhead Triceps Extension",   sets: 3, reps: "12–15", rest: 60,  note: "" }
      ]
    },
    {
      id: "lowerB",
      label: "Lower B",
      accent: "#5fd39a",
      focus: "Hamstring + glute focus",
      exercises: [
        { name: "Barbell Hip Thrust",       sets: 4, reps: "6–10",  rest: 150, note: "Heavy day — drive through heels." },
        { name: "Bulgarian Split Squat",    sets: 3, reps: "8–12",  rest: 120, note: "Per leg." },
        { name: "Leg Press",                sets: 3, reps: "10–15", rest: 120, note: "" },
        { name: "Lying Leg Curl",           sets: 3, reps: "10–15", rest: 90,  note: "" },
        { name: "Stiff-Leg Deadlift",       sets: 3, reps: "8–12",  rest: 120, note: "Hamstrings loaded, soft knees." },
        { name: "Seated Calf Raise",        sets: 4, reps: "15–20", rest: 60,  note: "" },
        { name: "Hip Abduction Machine",    sets: 3, reps: "15–20", rest: 60,  note: "Squeeze at the top." }
      ]
    }
  ]
};


/* =====================================================================
   "SURPRISE ME" GENERATOR  —  edit the pools below to add/remove options.
   ---------------------------------------------------------------------
   The generator picks from these pools each time. More names per pool =
   more variety. It follows the rule: 2× each body part + 1–2 arms
   (see GEN.recipe). A "focus" just adds one extra pick to that group.
   Logged weights are remembered per exercise name, so a lift's last
   numbers follow it into any generated session.
   ===================================================================== */

const POOLS = {
  upper: {
    chest:     ["Barbell Bench Press", "Incline DB Press", "Machine Chest Press",
                "Flat DB Press", "Weighted Push-Up", "Incline Barbell Press", "Chest Fly",
                "Smith Machine Bench Press", "Smith Machine Incline Press"],
    back:      ["Chest-Supported Row", "Seated Cable Row", "Lat Pulldown",
                "Weighted / Assisted Pull-Up", "Barbell Row", "Single-Arm DB Row", "Rack Pull"],
    shoulders: ["Seated DB Shoulder Press", "Machine Shoulder Press",
                "Seated Overhead Press", "Plate-Loaded Shoulder Press"],   // presses
    sideDelts: ["DB Lateral Raise", "Cable Lateral Raise"],
    rearDelts: ["Face Pull", "Rear Delt Fly"],
    biceps:    ["DB Bicep Curl", "EZ-Bar Curl", "Cable Curl", "Incline DB Curl", "Hammer Curl"],
    triceps:   ["Cable Rope Triceps", "Overhead Triceps Extension",
                "Skullcrusher", "Close-Grip Bench Press", "Triceps Pushdown"]
  },
  lower: {
    quads:      ["Barbell Back Squat", "Hack Squat", "Leg Press",
                 "Walking Lunge", "Leg Extension"],
    hamstrings: ["Romanian Deadlift", "Seated Leg Curl", "Lying Leg Curl",
                 "Stiff-Leg Deadlift"],
    glutes:     ["Barbell Hip Thrust", "Hip Abduction Machine", "Bulgarian Split Squat"],
    calves:     ["Standing Calf Raise", "Seated Calf Raise"]
  }
};

// How a generated session is assembled. [poolName, howMany, {sets, reps, rest}]
const GEN = {
  upper: {
    accent: "#f06ea8",
    recipe: [
      ["chest",     2, { sets: 4, reps: "6–10",  rest: 120 }],
      ["back",      2, { sets: 4, reps: "8–12",  rest: 120 }],
      ["shoulders", 1, { sets: 3, reps: "8–12",  rest: 90  }],
      ["sideDelts", 1, { sets: 3, reps: "12–20", rest: 60  }],
      ["rearDelts", 1, { sets: 3, reps: "15–20", rest: 60  }],
      ["biceps",    1, { sets: 3, reps: "10–15", rest: 60  }],
      ["triceps",   1, { sets: 3, reps: "12–15", rest: 60  }]
    ],
    // focus label -> which pool gets one extra exercise
    focuses: { Chest: "chest", Back: "back", Shoulders: "shoulders", "Rear Delts": "rearDelts", Arms: "biceps" }
  },
  lower: {
    accent: "#f0a86e",
    recipe: [
      ["quads",      2, { sets: 4, reps: "6–10",  rest: 150 }],
      ["hamstrings", 2, { sets: 3, reps: "8–12",  rest: 120 }],
      ["glutes",     2, { sets: 3, reps: "10–15", rest: 90  }],
      ["calves",     1, { sets: 4, reps: "12–20", rest: 60  }]
    ],
    focuses: { Quads: "quads", Hamstrings: "hamstrings", Glutes: "glutes" }
  }
};
