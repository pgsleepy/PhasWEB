import test from "node:test";
import assert from "node:assert/strict";
import { huntBlink } from "../phasweb-next/src/lib/blinks.ts";
import { tapInterval } from "../phasweb-next/src/lib/footsteps.ts";
import { fresh, observations, matches } from "../phasweb-next/src/lib/journal.ts";
import { ghosts } from "../phasweb-next/src/lib/ghosts.ts";

test("hunt visibility follows each timer sequence, including overlapping Oni events", () => {
  for (const [name, low, high] of [
    ["Spirit", 0.307, 0.332],
    ["Phantom", 0.115, 0.14],
    ["Oni", 0.553, 0.63],
    ["Deogen", 0.531, 0.565],
  ]) {
    const { duration, transitions } = huntBlink(name).cycle;
    const visible = transitions.reduce(
      (sum, [time, on], i) => sum + (on ? (transitions[i + 1]?.[0] ?? duration) - time : 0),
      0,
    );
    assert.ok(visible / duration >= low && visible / duration <= high, name);
  }
});
test("Obake changes only on designated flashes", () => {
  const { changes, transitions } = huntBlink("Obake").cycle;
  const flashes = transitions.filter(([, on]) => on);
  assert.deepEqual(
    changes.map((start) => flashes.findIndex(([time]) => time === start) + 1),
    [12, 27, 39, 54, 62, 80, 105, 120],
  );
  assert.equal(changes[0], 6590);
  assert.deepEqual(huntBlink("Spirit").cycle.changes, []);
});
test("blink observations keep the similar Oni and Deogen patterns and allow a Mimic", () => {
  for (const mode of [0, 1, 2]) {
    const options = (label) =>
      ghosts
        .filter((g) =>
          matches(g, { ...fresh(mode), tests: [observations.findIndex(([s]) => s.includes(label))] }),
        )
        .map((g) => g.name);
    assert.deepEqual(options("Visible over half"), ["Deogen", "Oni", "The Mimic"]);
    assert.deepEqual(options("Hidden for over"), ["Phantom", "The Mimic"]);
  }
});
test("tap interval measures seconds over the number of gaps", () => {
  assert.equal(tapInterval([]), null);
  assert.equal(tapInterval([28]), null);
  assert.equal(tapInterval([100, 650, 1100]), 0.5);
});
