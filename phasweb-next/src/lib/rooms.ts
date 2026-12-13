import { randomBytes } from "node:crypto";
import { fresh, update, valid, type Journal, type Change } from "./journal.ts";

type Player = { id: string; name: string; last: number; approved: boolean; lastAction?: string };
type Room = {
  players: Map<string, Player>;
  host: string;
  approval: boolean;
  journal: Journal;
  active: number;
};
export type Session = { code: string; token: string };
export type View = {
  code: string;
  host: boolean;
  waiting: boolean;
  now: number;
  players: { id: string; name: string; host: boolean; waiting: boolean }[];
  journal?: Journal;
};
export type RequestData = Partial<Session> & {
  action: "create" | "join" | "poll" | "leave" | "edit" | "approve" | "remove" | "transfer";
  name?: string;
  approval?: boolean;
  target?: string;
  id?: string;
  change?: Change;
  seed?: Change[];
};
const shared = globalThis as typeof globalThis & { phasRooms?: Map<string, Room> };
const rooms = (shared.phasRooms ??= new Map());
const idle = 30 * 60_000;
function requireValue(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(randomBytes(6), (byte) => alphabet[byte % 32]).join("");
}
function elect(r: Room, now: number) {
  const active = [...r.players].filter(([, p]) => p.approved && now - p.last < 60_000);
  if (!active.some(([token]) => token === r.host) && active.length) r.host = active[0][0];
}
export function handle(data: RequestData, now = Date.now()) {
  requireValue(data && typeof data === "object", "Invalid request");
  const { action, change } = data;
  const joining = action === "create" || action === "join";
  const name = typeof data.name === "string" ? data.name.trim() : "";
  if (joining) requireValue(name && name.length <= 24, "Enter a name (1–24 characters).");
  else
    requireValue(
      ["poll", "leave", "edit", "approve", "remove", "transfer"].includes(action),
      "Unknown action.",
    );
  let { code, token } = data;
  if (action === "create") {
    for (const [id, r] of rooms) if (now - r.active > idle) rooms.delete(id);
    requireValue(rooms.size < 2000, "Room limit reached. Try later.");
    do {
      code = makeCode();
    } while (rooms.has(code));
    const seed = data.seed ?? [];
    requireValue(Array.isArray(seed) && seed.length <= 64 && seed.every(valid), "Invalid journal");
    const journal = seed.reduce((j, c) => update(j, c, now), fresh());
    rooms.set(code, {
      players: new Map(),
      host: "",
      approval: data.approval === true,
      journal,
      active: now,
    });
  }
  requireValue(code, "Enter a room code.");
  const r = rooms.get(code);
  requireValue(r && now - r.active <= idle, "Room expired or code not found.");
  if (joining) {
    for (const [key, p] of r.players)
      if (now - p.last > 120_000 && (!p.approved || r.players.size >= 12)) r.players.delete(key);
    requireValue(r.players.size < 12, "Room is full.");
    token = randomBytes(24).toString("hex");
    if (action === "create") r.host = token;
    r.players.set(token, {
      name,
      last: now,
      id: randomBytes(8).toString("hex"),
      approved: !r.approval || action === "create",
    });
  }
  requireValue(token, "Room access ended.");
  const p = r.players.get(token);
  requireValue(p, "Room access ended.");
  p.last = now;
  elect(r, now);
  if (action === "leave") {
    r.players.delete(token);
    elect(r, now);
    if (![...r.players.values()].some((player) => player.approved)) rooms.delete(code);
    return {};
  }
  if (p.approved) r.active = now;
  if (action === "edit") {
    requireValue(
      p.approved && change && valid(change) && typeof data.id === "string" && data.id.length <= 64,
      "Invalid edit.",
    );
    if (p.lastAction !== data.id) {
      r.journal = update(r.journal, change, now);
      p.lastAction = data.id;
    }
  }
  if (action === "approve" || action === "remove" || action === "transfer") {
    requireValue(r.host === token, "Only the host can do this.");
    const target = [...r.players].find(([, member]) => member.id === data.target);
    requireValue(target && target[0] !== token, "Player no longer available.");
    if (action === "approve") target[1].approved = true;
    if (action === "remove") r.players.delete(target[0]);
    if (action === "transfer" && target[1].approved) r.host = target[0];
  }
  const host = r.host === token;
  const view: View = {
    code,
    host,
    waiting: !p.approved,
    now,
    journal: p.approved ? r.journal : undefined,
    players: [...r.players]
      .filter(([, m]) => p.approved && (m.approved || host) && now - m.last < 30_000)
      .map(([k, m]) => ({ name: m.name, id: m.id, host: r.host === k, waiting: !m.approved })),
  };
  return { view, session: { code, token } };
}
