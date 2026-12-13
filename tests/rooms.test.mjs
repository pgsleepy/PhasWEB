import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../phasweb-next/src/lib/rooms.ts";

function pair(approval = false) {
  const host = handle({ action: "create", name: "Host", approval }).session;
  const guest = handle({ action: "join", code: host.code, name: "Guest" }).session;
  return { host, guest };
}
const poll = (s) => handle({ ...s, action: "poll" }).view;

test("joining, concurrent independent edits, and room isolation", () => {
  const { host, guest } = pair();
  const other = pair().host;
  handle({ ...host, action: "edit", id: "a", change: { field: "mark", key: "box", value: 1 } });
  handle({ ...guest, action: "edit", id: "b", change: { field: "mark", key: "emf", value: -1 } });
  assert.deepEqual(poll(guest).journal.marks, { box: 1, emf: -1 });
  assert.deepEqual(poll(host).journal, poll(guest).journal);
  assert.deepEqual(poll(other).journal.marks, {});
  assert.throws(() => poll({ ...host, code: other.code }));
  assert.throws(() =>
    handle({ ...host, action: "edit", id: "c", change: { field: "mark", key: "unknown", value: 1 } }),
  );
});
test("unapproved clients cannot inspect or edit the journal, approve themselves or remove others", () => {
  const { host, guest } = pair(true);
  const target = poll(host).players.find((p) => p.waiting).id;
  assert.equal(poll(guest).journal, undefined);
  assert.throws(() => handle({ ...guest, action: "edit", id: "blocked", change: { field: "reset" } }));
  assert.throws(() => handle({ ...guest, action: "approve", target }));
  handle({ ...host, action: "approve", target });
  assert.ok(poll(guest).journal);
  assert.throws(() => handle({ ...guest, action: "remove", target: poll(host).players[0].id }));
  handle({ ...host, action: "transfer", target });
  assert.ok(poll(guest).host);
  handle({ ...guest, action: "remove", target: poll(host).players[0].id });
  assert.throws(() => poll(host));
});
test("timer retries are idempotent and idle rooms expire", () => {
  const { host, guest } = pair();
  const request = { ...host, action: "edit", change: { field: "timer", value: 0 }, id: "retry" };
  const now = Date.now();
  handle(request, now);
  handle(request, now + 3000);
  assert.equal(poll(guest).journal.started[0], now);
  handle({ ...host, action: "leave" });
  assert.ok(poll(guest).host);
  assert.throws(() => handle({ ...guest, action: "poll" }, now + 31 * 60_000));
});
