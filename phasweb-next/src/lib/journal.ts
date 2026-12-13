import { clues, ghosts, huntPaces, type Ghost, type Evidence } from "./ghosts.ts";

export const observations = [
  ["Stepped in salt", "Wraith"],
  ["Turned a light on", "Mare"],
  ["Switched breaker on", "Hantu"],
  ["Changed favorite room", "Goryo"],
  ["Mist ball event", "Oni"],
  ["Hunt before 180s after incense", "Spirit"],
  ["Hunt 60–89s after incense", "Demon", true],
  ["Changed model for one blink", "Obake", true],
  ["Distinctive mic scream", "Banshee", true],
  ["Crawls as it approaches", "Deogen", true],
  ["Several objects thrown at once", "Poltergeist", true],
  ["Breath from ghost in hunt", "Hantu", true],
  ["Speeds up near electronics", "Raiju", true],
  ["Speed follows my movement", "Dayan", true],
  ["Hidden for over a second", "Phantom", true],
  ["Visible over half the hunt", ["Oni", "Deogen"], true],
] as const;

// Observation indices are persisted in solo journals and shared over HTTP.
// Keep their identities stable when reordering the visible checklist.
export const observationGroups = [
  { title: "Quick checks", ids: [0, 1, 2, 4, 10] },
  { title: "During a hunt", ids: [9, 14, 15, 7, 11] },
  { title: "Equipment & movement tests", ids: [12, 13, 8] },
  { title: "Timing & room changes", ids: [6, 5, 3] },
];
export const modes = ["0 sanity / 0 evidence", "Insanity", "Nightmare", "Standard"];
export const speeds = ["Slow", "Normal", "Fast"];
export const sight = ["Speeds up", "No change"];
export const timers = ["Incense", "Hunt cooldown"];

export type Journal = {
  mode: number;
  marks: Partial<Record<Evidence, number>>;
  excluded: string[];
  pick: string;
  speed: number;
  los: number;
  tests: number[];
  started: number[];
};
export function fresh(mode = 3): Journal {
  return { mode, marks: {}, excluded: [], pick: "", speed: -1, los: -1, tests: [], started: [0, 0] };
}

function speedBand(speed: number) {
  if (speed < 1.65) return 0;
  if (speed > 1.75) return 2;
  return 1;
}
export function matches(g: Ghost, j: Journal) {
  const mimic = g.name === "The Mimic";
  if (j.excluded.includes(g.name)) return false;
  if (mimic && j.marks.orb === -1) return false;
  // A hidden slot may contain a ruled-out clue. Forced clues occupy visible slots first.
  const found = clues.filter(
    (k) => (j.mode || k === "orb") && j.marks[k] === 1 && !(mimic && k === "orb"),
  );
  if (j.mode && g.forced && !found.includes(g.forced)) found.push(g.forced);
  if (found.length > j.mode || found.some((k) => !g.clues.includes(k) || j.marks[k] === -1))
    return false;
  if (g.clues.filter((k) => j.marks[k] !== -1).length < j.mode) return false;
  if (mimic || j.mode === 3) return true;
  if (j.los !== -1 && g.name !== "Kormos" && g.name !== "Dayan" && g.accelerates !== (j.los === 0))
    return false;
  const paces = huntPaces(g, j.mode);
  // Treat the nearest Hantu temperature and Moroi sanity bands as normal by ear.
  if (j.speed !== -1 && !paces.some((pace) => speedBand(pace) === j.speed)) return false;
  return j.tests.every((i) => {
    const [, name, positive] = observations[i];
    const hit = typeof name === "string" ? name === g.name : name.some((n) => n === g.name);
    return positive ? hit : !hit;
  });
}

export type Change =
  | { field: "mode" | "speed" | "los" | "timer"; value: number }
  | { field: "mark"; key: Evidence; value: number }
  | { field: "pick"; value: string }
  | { field: "exclude"; key: string; value: boolean }
  | { field: "test"; key: number; value: boolean }
  | { field: "reset" | "clear" | "clearBehavior" };

function range(value: number, min: number, max: number) {
  return Number.isInteger(value) && value >= min && value <= max;
}
export function valid(c: Change) {
  if (!c || typeof c !== "object") return false;
  switch (c.field) {
    case "reset":
    case "clearBehavior":
    case "clear":
      return true;
    case "mode":
      return range(c.value, 0, 3);
    case "speed":
      return range(c.value, -1, 2);
    case "los":
      return range(c.value, -1, 1);
    case "timer":
      return range(c.value, -timers.length, timers.length - 1);
    case "mark":
      return clues.includes(c.key) && range(c.value, -1, 1);
    case "pick":
      return c.value === "" || ghosts.some((g) => g.name === c.value);
    case "exclude":
      return typeof c.value === "boolean" && ghosts.some((g) => g.name === c.key);
    case "test":
      return typeof c.value === "boolean" && range(c.key, 0, observations.length - 1);
    default:
      return false;
  }
}
function toggle<T>(list: T[], key: T, on: boolean) {
  return on ? [...new Set([...list, key])] : list.filter((x) => x !== key);
}

export function update(j: Journal, c: Change, now = Date.now()): Journal {
  switch (c.field) {
    case "reset":
      return fresh(j.mode);
    case "clearBehavior":
      return { ...j, speed: -1, los: -1, tests: [] };
    case "clear":
      return { ...fresh(j.mode), started: j.started };
    case "mode":
      return { ...j, mode: c.value };
    case "mark":
      return j.mode || c.key === "orb" ? { ...j, marks: { ...j.marks, [c.key]: c.value } } : j;
    case "speed":
    case "los":
      return { ...j, [c.field]: c.value };
    case "pick":
      return { ...j, pick: c.value, excluded: toggle(j.excluded, c.value, false) };
    case "exclude":
      return {
        ...j,
        excluded: toggle(j.excluded, c.key, c.value),
        pick: c.value && j.pick === c.key ? "" : j.pick,
      };
    case "test":
      return { ...j, tests: toggle(j.tests, c.key, c.value) };
    case "timer": {
      const started = [...j.started];
      if (c.value < 0) started[~c.value] = 0;
      else started[c.value] = now;
      return { ...j, started };
    }
  }
}
