import { Check, Copy, Crown, LogOut, Users, X } from "lucide-react";
import { useState } from "react";
import type { useJournal } from "../lib/useJournal";

export function Multiplayer({
  room,
  close,
  invite,
}: {
  room: ReturnType<typeof useJournal>;
  close: () => void;
  invite: string;
}) {
  const { view, connect, busy, leave, send, offline } = room;
  const [name, setName] = useState(() => localStorage.getItem("name") ?? "");
  const [code, setCode] = useState(invite);
  const [approval, setApproval] = useState(false);
  const [copy, setCopy] = useState("Copy invite");
  function exit() {
    leave();
    close();
  }
  if (view?.waiting)
    return (
      <>
        <h2>Waiting for host</h2>
        <p>Request sent to room {view.code}.</p>
        <button onClick={exit}>Cancel request</button>
      </>
    );
  if (view)
    return (
      <>
        <h2>
          <Users />
          Room {view.code}
        </h2>
        <p>{offline ? "Reconnecting…" : "Share this code with your team."}</p>
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin + "/?room=" + view.code);
              setCopy("Link copied");
            } catch {
              setCopy("Share code " + view.code);
            }
          }}
        >
          <Copy />
          {copy}
        </button>
        <h4>Players</h4>
        {view.players.map((p) => (
          <div key={p.id} className="member line">
            {p.host && <Crown />}
            {p.name}
            {p.waiting && " · Waiting"}
            {view.host && !p.host && (
              <>
                <button
                  className="right"
                  title={(p.waiting ? "Approve " : "Transfer host to ") + p.name}
                  onClick={() => send({ action: p.waiting ? "approve" : "transfer", target: p.id })}
                >
                  {p.waiting ? <Check /> : <Crown />}
                </button>
                <button
                  title={"Remove " + p.name}
                  onClick={() => send({ action: "remove", target: p.id })}
                >
                  <X />
                </button>
              </>
            )}
          </div>
        ))}
        <div className="actions">
          <button onClick={exit}>
            <LogOut />
            Leave room
          </button>
          <button className="primary" onClick={close}>
            Journal
          </button>
        </div>
      </>
    );
  async function enter(id: string) {
    if (await connect(name.trim(), id, approval)) close();
  }
  return (
    <>
      <h2>
        <Users />
        Multiplayer
      </h2>
      <p>Share one live journal. Leaving restores your solo case.</p>
      <label>
        Your name
        <input
          autoComplete="nickname"
          placeholder="Investigator"
          maxLength={24}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          enter(code);
        }}
      >
        <label>
          Room code
          <input
            autoComplete="off"
            placeholder="6 characters"
            value={code}
            maxLength={6}
            onChange={(e) => setCode(e.target.value.trim().toUpperCase())}
          />
        </label>
        <button className="primary" disabled={busy || !name.trim() || code.length !== 6}>
          Join room
        </button>
      </form>
      <hr />
      <p>Start a room with your solo findings. Timers start fresh.</p>
      <label className="checkbox">
        <input type="checkbox" checked={approval} onChange={(e) => setApproval(e.target.checked)} />
        Require approval to join
      </label>
      <button className="wide" disabled={busy || !name.trim()} onClick={() => enter("")}>
        Create room
      </button>
    </>
  );
}
