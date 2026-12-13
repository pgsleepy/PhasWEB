import { useEffect, useRef, useState } from "react";
import { clues } from "./ghosts";
import { fresh, update, type Journal, type Change } from "./journal";
import type { RequestData, Session, View } from "./rooms";

class RoomError extends Error {}
async function request(data: RequestData) {
  const response = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(7000),
  });
  const result = await response.json();
  if (result.error) throw new RoomError(result.error);
  return result as { view: View; session: Session };
}
function seed(j: Journal): Change[] {
  const changes: Change[] = [
    { field: "los", value: j.los },
    { field: "speed", value: j.speed },
    { field: "pick", value: j.pick },
  ];
  for (const key of clues) if (j.marks[key]) changes.push({ field: "mark", key, value: j.marks[key]! });
  for (const key of j.excluded) changes.push({ field: "exclude", key, value: true });
  for (const key of j.tests) changes.push({ field: "test", key, value: true });
  changes.push({ field: "mode", value: j.mode });
  return changes;
}

export function useJournal() {
  const [solo, setSolo] = useState(() => fresh());
  const [view, setView] = useState<View>();
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<Session>();
  const queue = useRef<RequestData[]>([]);
  const wake = useRef(() => {});
  useEffect(() => {
    try {
      const saved = localStorage.getItem("solo-v1");
      if (saved) setSolo(JSON.parse(saved));
      const room = sessionStorage.getItem("room-v1");
      if (room) setSession(JSON.parse(room));
    } catch {
      setError("Could not restore this session.");
    }
  }, []);
  function disconnect() {
    queue.current = [];
    setSession(undefined);
    setView(undefined);
    setOffset(0);
    setOffline(false);
    sessionStorage.removeItem("room-v1");
  }
  // Serialize requests and replay pending field edits over each incoming snapshot.
  useEffect(() => {
    if (!session) return;
    let stopped = false,
      running = false,
      timeout: ReturnType<typeof setTimeout>;
    async function sync() {
      if (stopped || running) return;
      running = true;
      clearTimeout(timeout);
      const next = queue.current[0];
      let delay = 1500;
      try {
        const { view } = await request({ ...session, ...(next ?? { action: "poll" }) });
        if (stopped) return;
        if (next) queue.current.shift();
        setOffline(false);
        setOffset(view.now - Date.now());
        if (view.journal)
          for (const item of queue.current)
            if (item.change) view.journal = update(view.journal, item.change, view.now);
        setView(view);
        if (queue.current.length) delay = 0;
      } catch (err) {
        if (stopped) return;
        if (err instanceof RoomError) {
          setError(err.message);
          if (next) queue.current.shift();
          else {
            disconnect();
            return;
          }
        } else {
          setOffline(true);
          delay = 3000;
        }
      } finally {
        running = false;
        if (!stopped) timeout = setTimeout(sync, delay);
      }
    }
    wake.current = sync;
    sync();
    return () => {
      stopped = true;
      clearTimeout(timeout);
    };
  }, [session]);

  async function connect(name: string, code: string, approval: boolean) {
    setBusy(true);
    setError("");
    try {
      const result = await request(
        code ? { action: "join", code, name } : { action: "create", name, approval, seed: seed(solo) },
      );
      setSession(result.session);
      setView(result.view);
      sessionStorage.setItem("room-v1", JSON.stringify(result.session));
      localStorage.setItem("name", name);
      return !result.view.waiting;
    } catch (err) {
      setError(err instanceof RoomError ? err.message : "Could not connect. Check your connection.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  function send(data: RequestData) {
    queue.current.push(data);
    wake.current();
  }
  function change(c: Change) {
    if (session) {
      if (!view?.journal) return;
      setView({ ...view, journal: update(view.journal, c, Date.now() + offset) });
      send({ action: "edit", change: c, id: Date.now() + "-" + Math.random() });
    } else {
      const next = update(solo, c);
      setSolo(next);
      localStorage.setItem("solo-v1", JSON.stringify(next));
    }
  }
  function leave() {
    if (session) request({ ...session, action: "leave" }).catch(() => {});
    disconnect();
  }
  return {
    journal: view?.journal ?? solo,
    change,
    view,
    session,
    connect,
    busy,
    leave,
    send,
    offset,
    error,
    setError,
    offline,
  };
}
