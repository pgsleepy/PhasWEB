export const evidence = {
  emf: "EMF Level 5",
  dots: "D.O.T.S. Projector",
  uv: "Ultraviolet",
  cold: "Freezing Temps",
  orb: "Ghost Orbs",
  writing: "Ghost Writing",
  box: "Spirit Box",
};
export type Evidence = keyof typeof evidence;
export const clues = Object.keys(evidence) as Evidence[];

export type Ghost = {
  name: string;
  tell: string;
  portrait: number;
  clues: Evidence[];
  forced?: Evidence;
  test: string;
  speed: string;
  basePaces: number[];
  hunt: string;
  accelerates: boolean;
};

function ghost(
  name: string,
  tell: string,
  clues: Evidence[],
  test: string,
  pace: number | [number, number] | [number, number, number] | "Varies" = 1.7,
  hunt = "50%",
  accelerates = true,
  forced?: Evidence,
) {
  const basePaces = pace === "Varies" ? [] : Array.isArray(pace) ? pace : [pace];
  const discrete = ["Jinn", "Kormos", "Obambo", "Raiju", "Revenant", "The Twins"].includes(name);
  const speed =
    pace === "Varies"
      ? "Varies"
      : discrete || basePaces.length < 2
        ? basePaces.join(" / ")
        : basePaces[0] + "–" + basePaces.at(-1);
  return { name, tell, clues, test, speed, hunt, accelerates, forced, basePaces };
}

// Ordered to match the portrait atlas. Speeds are before sustained visual contact.
export const ghosts: Ghost[] = [
  ghost(
    "Aswang",
    "Fast pursuit",
    ["dots", "cold", "writing"],
    "Starts slow. Reaches top speed in 8.7 seconds on sight. Cannot kill you in an official hiding spot.",
    1.53,
  ),
  ghost(
    "Banshee",
    "Single target",
    ["uv", "orb", "dots"],
    "Chases one target and ignores others while the target is inside. Listen for a wail on the parabolic mic.",
    1.7,
    "50% of target",
  ),
  ghost(
    "Dayan",
    "Mirrors motion",
    ["emf", "orb", "box"],
    "Within 10 m it slows to 1.2 when you stop and rushes at 2.25 when you move. Normal farther away.",
    [1.2, 1.7, 2.25],
    "45% still · 65% moving",
  ),
  ghost(
    "Deildegast",
    "Slower with props",
    ["emf", "writing", "dots"],
    "Starts at 3 m/s. Each unique prop used between hunts cuts 0.1 m/s. Resets after a hunt or crucifix burn.",
    [0.4, 1.7, 3],
    "50%",
    false,
  ),
  ghost(
    "Demon",
    "Short cooldown",
    ["uv", "writing", "cold"],
    "Can hunt 60 seconds after incense or 20 seconds after the last hunt. Time natural hunts only.",
    1.7,
    "70% · ability at any sanity",
  ),
  ghost(
    "Deogen",
    "Crawls up close",
    ["box", "writing", "dots"],
    "Always finds you. Sprints at 3 m/s from afar, then crawls at 0.4 up close. Loop it instead of hiding.",
    [0.4, 1.7, 3],
    "40%",
    false,
    "box",
  ),
  ghost(
    "Gallu",
    "Enrages",
    ["emf", "uv", "box"],
    "Salt, incense or a crucifix can enrage it. Listen for a fast hunt followed by a slower, weakened one.",
    [1.36, 1.7, 1.955],
    "40–60%",
  ),
  ghost(
    "Goryo",
    "Stays nearby",
    ["emf", "uv", "dots"],
    "Track the favorite room over time. A natural change rules it out. With evidence enabled, watch D.O.T.S. remotely on camera while the room is empty.",
    1.7,
    "50%",
    true,
    "dots",
  ),
  ghost(
    "Hantu",
    "Fast in cold",
    ["uv", "orb", "cold"],
    "Fast in cold rooms, slow in warm rooms. Look for breath from its head during hunts with the breaker off.",
    [1.4, 1.75, 2.7],
    "50%",
    false,
    "cold",
  ),
  ghost(
    "Jinn",
    "Power boost",
    ["emf", "uv", "cold"],
    "Compare a long corridor chase with the breaker on and off. With power it rushes from afar, losing that boost within 3 m.",
    [1.7, 2.5],
    "50%",
  ),
  ghost(
    "Kormos",
    "Follows noise",
    ["uv", "orb", "box"],
    "Tracks sound on the same floor. Speeds up toward noise. It needs movement within 5 m to see you.",
    [1.7, 2.21],
    "50% · 70% sprinting in room",
  ),
  ghost(
    "Mare",
    "Favors darkness",
    ["box", "orb", "writing"],
    "Try turning a light on as it approaches. An immediate switch off is a clue. A ghost switching a room light on rules it out.",
    1.7,
    "60% dark · 40% lit",
  ),
  ghost(
    "Moroi",
    "Fast at 0%",
    ["box", "writing", "cold"],
    "Faster as sanity falls, reaching 2.25 m/s at zero before a chase. Incense disorients it 50% longer.",
    [1.5, 1.66, 2.25],
    "50%",
    true,
    "box",
  ),
  ghost(
    "Myling",
    "Quiet steps",
    ["emf", "uv", "writing"],
    "On the same floor, compare footsteps with a flickering flashlight. If you only hear steps around the time it flickers, suspect a Myling.",
  ),
  ghost(
    "Obake",
    "Shapeshifts",
    ["emf", "uv", "orb"],
    "Watch every visible blink during a hunt. Its model briefly changes. With evidence, check for a six-finger handprint.",
    1.7,
    "50%",
    true,
    "uv",
  ),
  ghost(
    "Obambo",
    "Mood swings",
    ["uv", "writing", "dots"],
    "Alternates between slow, calm hunts and fast, aggressive hunts about every two minutes.",
    [1.445, 1.955],
    "10% calm · 65% aggressive",
  ),
  ghost(
    "Oni",
    "More visible",
    ["emf", "cold", "dots"],
    "Check several hunt blinks. It stays visible for unusually long stretches. A mist ball that hisses on contact rules it out.",
  ),
  ghost(
    "Onryo",
    "Flame sensitive",
    ["box", "orb", "cold"],
    "Place a lit firelight over a crucifix. It should extinguish the flame before using the cross. Count blowouts in groups of three.",
    1.7,
    "60% · third blowout at any sanity",
  ),
  ghost(
    "Phantom",
    "Fades from sight",
    ["box", "uv", "dots"],
    "Photograph it during an event. It can vanish while the sound continues. During hunts it stays invisible for long intervals.",
  ),
  ghost(
    "Poltergeist",
    "Multi-throw",
    ["box", "uv", "writing"],
    "Pile up loose objects. Watch for several objects exploding out of the pile at exactly the same instant.",
  ),
  ghost(
    "Raiju",
    "Tech boost",
    ["emf", "orb", "dots"],
    "Put powered equipment along part of its path. Listen for a sudden speed boost near the devices and a drop away from them.",
    [1.7, 2.5],
    "50% · 65% near electronics",
  ),
  ghost(
    "Revenant",
    "Sprints at targets",
    ["orb", "writing", "cold"],
    "Listen from hiding. Very slow footsteps become a sprint when it detects a player. It runs to the last known position.",
    [1, 3],
    "50%",
    false,
  ),
  ghost(
    "Shade",
    "Avoids players",
    ["emf", "writing", "cold"],
    "Check where the hunt actually starts. It cannot begin a natural hunt in the same room as a player. It may step through a doorway first.",
    1.7,
    "35%",
  ),
  ghost(
    "Spirit",
    "Long cooldown",
    ["emf", "box", "writing"],
    "Use incense near the ghost. A natural hunt before 180 seconds rules it out. Repeat the test since a late hunt alone proves little.",
  ),
  ghost(
    "Thaye",
    "Slows with age",
    ["orb", "writing", "dots"],
    "Spend time near it between hunts. It gets slower as it ages. Ask its age twice on a Ouija board if available.",
    [1, 1.7, 2.75],
    "75% down to 15%",
    false,
  ),
  ghost(
    "The Mimic",
    "Copies traits",
    ["uv", "cold", "box"],
    "Scan the favorite room with night vision. Extra orbs persist even at zero evidence. Watch for incompatible abilities between hunts.",
    "Varies",
    "Copied ghost",
  ),
  ghost(
    "The Twins",
    "Two paces",
    ["emf", "box", "cold"],
    "One pace per hunt. Compare a slow 1.5 m/s hunt with a fast 1.9 m/s hunt. Watch for paired interactions.",
    [1.5, 1.9],
  ),
  ghost(
    "Wraith",
    "Ignores salt",
    ["emf", "box", "dots"],
    "Lay salt across a narrow path and verify it walks directly over it. A disturbed pile rules out a Wraith.",
  ),
  ghost(
    "Yokai",
    "Short hearing",
    ["box", "orb", "dots"],
    "Out of sight, test voice or a held active device several meters away during a hunt. It only detects these at close range.",
    1.7,
    "50% · 80% with talking",
  ),
  ghost(
    "Yurei",
    "Door slams",
    ["dots", "orb", "cold"],
    "Watch the entrance door outside hunts and events. A full closure is distinctive. Incense also keeps it near its room.",
  ),
].map((g, portrait) => ({ ...g, portrait }));

export function huntPaces(g: Ghost, mode: number) {
  return g.name === "Moroi" && mode === 0 ? [2.25] : g.basePaces;
}
