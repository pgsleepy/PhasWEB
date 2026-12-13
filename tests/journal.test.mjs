import test from "node:test";
import assert from "node:assert/strict";
import { ghosts, clues } from "../phasweb-next/src/lib/ghosts.ts";
import { fresh, matches, update, observations } from "../phasweb-next/src/lib/journal.ts";

const names = (j) => ghosts.filter((g) => matches(g, j)).map((g) => g.name);
test("30 unique ghosts with distinct valid evidence sets", () => {
  assert.equal(ghosts.length, 30);
  assert.equal(new Set(ghosts.map((g) => g.name)).size, 30);
  assert.equal(new Set(ghosts.map((g) => g.clues.slice().sort().join())).size, 30);
  for (const g of ghosts) {
    assert.equal(new Set(g.clues).size, 3);
    assert.ok(g.clues.every((k) => clues.includes(k)));
    assert.ok(!g.forced || g.clues.includes(g.forced));
    assert.ok(
      names({ ...fresh(), marks: Object.fromEntries(g.clues.map((k) => [k, 1])) }).includes(g.name),
    );
  }
});
test("hidden evidence can be ruled out but forced evidence must be visible", () => {
  const j = { ...fresh(2), marks: { emf: 1, uv: 1 } };
  assert.ok(!names(j).includes("Goryo"));
  assert.ok(names({ ...j, marks: { emf: 1, uv: -1 } }).includes("Goryo"));
  assert.ok(!names({ ...j, marks: { dots: -1 } }).includes("Goryo"));
  assert.ok(!names({ ...fresh(1), marks: { cold: 1 } }).includes("Moroi"));
  assert.ok(names({ ...fresh(1), marks: { box: 1 } }).includes("Moroi"));
});
test("Mimic gets bonus orbs in every mode", () => {
  const keys = ["uv", "cold", "box"];
  for (let mode = 0; mode <= 3; mode++) {
    const marks = { orb: 1, ...Object.fromEntries(keys.slice(0, mode).map((k) => [k, 1])) };
    assert.deepEqual(names({ ...fresh(mode), marks }), ["The Mimic"]);
    assert.ok(!names({ ...fresh(mode), marks: { orb: -1 } }).includes("The Mimic"));
  }
});
test("zero mode honors hunt behavior and ignores ordinary clues", () => {
  const j = { ...fresh(0), speed: 2, los: 1, marks: { emf: 1, orb: -1 } };
  assert.ok(names(j).includes("Revenant"));
  assert.ok(!names(j).includes("Moroi"));
  assert.ok(!names(j).includes("The Mimic"));
  const tests = [observations.findIndex(([label]) => label.includes("model"))];
  assert.deepEqual(names({ ...fresh(0), tests }), ["Obake", "The Mimic"]);
});
test("reset keeps difficulty, clear retains timer", () => {
  let j = update(fresh(1), { field: "timer", value: 0 }, 100);
  j = update(j, { field: "mark", key: "box", value: 1 });
  assert.equal(update(j, { field: "clear" }).started[0], 100);
  assert.deepEqual(update(j, { field: "reset" }), fresh(1));
});

test("reduced modes combine ordinary evidence, forced clues, behavior and observations", () => {
  const tests = [observations.findIndex(([label]) => label.includes("model"))];
  for (const mode of [1, 2]) {
    assert.deepEqual(names({ ...fresh(mode), tests, marks: { uv: 1 } }), ["Obake", "The Mimic"]);
    assert.deepEqual(names({ ...fresh(mode), tests, marks: { box: 1 } }), ["The Mimic"]);
    assert.deepEqual(names({ ...fresh(mode), tests, marks: { emf: 1 } }), mode === 1 ? [] : ["Obake"]);
    assert.ok(!names({ ...fresh(mode), speed: 2 }).includes("Spirit"));
    assert.ok(names({ ...fresh(mode), speed: 0 }).includes("Moroi"));
    assert.ok(!names({ ...fresh(mode), los: 1 }).includes("Spirit"));
    const j = { ...fresh(mode), marks: { uv: 1 }, tests, los: 0, speed: 1 };
    assert.deepEqual(update(j, { field: "clearBehavior" }), { ...fresh(mode), marks: { uv: 1 } });
  }
  assert.equal(names({ ...fresh(3), tests, speed: 2, los: 1 }).length, 30);
});
