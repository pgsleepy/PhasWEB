import test from "node:test";
import assert from "node:assert/strict";
import { ghosts, huntPaces } from "../phasweb-next/src/lib/ghosts.ts";
import { stepInterval, previewTimes } from "../phasweb-next/src/lib/footsteps.ts";
import { observationGroups, observations } from "../phasweb-next/src/lib/journal.ts";

test("all presented speeds schedule evenly spaced footsteps", () => {
  for (const g of ghosts) {
    if (g.name !== "The Mimic") assert.ok(g.basePaces.length);
    for (const speed of g.basePaces) {
      const times = previewTimes(speed);
      assert.ok(times.length >= 4);
      for (let i = 1; i < times.length; i++) {
        assert.ok(Math.abs(times[i] - times[i - 1] - (1 / speed - 0.075)) < 1e-10);
      }
    }
  }
  assert.equal(Math.round(60 / stepInterval(1.7)), 117);
  assert.equal(Math.round(60 / stepInterval(3)), 232);
  assert.deepEqual(
    huntPaces(
      ghosts.find((g) => g.name === "Moroi"),
      0,
    ),
    [2.25],
  );
  assert.deepEqual(ghosts.find((g) => g.name === "The Twins").basePaces, [1.5, 1.9]);
});
test("observations appear once and retain their original saved IDs", () => {
  const ids = observationGroups.flatMap((g) => g.ids);
  assert.deepEqual(
    ids.slice().sort((a, b) => a - b),
    Object.keys(observations).map(Number),
  );
  assert.equal(ids[0], 0);
  assert.ok(ids.indexOf(5) > ids.indexOf(9));
});
