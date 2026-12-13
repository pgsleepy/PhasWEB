import {
  EyeClosed,
  Pause,
  Play,
  Eye,
  Footprints,
  Ghost as GhostIcon,
  HeartPulse,
  LayoutGrid,
  List,
  Search,
  Undo2,
  X,
  Pin,
} from "lucide-react";
import { useEffect, useState } from "react";
import { huntBlink } from "../lib/blinks";
import { Portrait } from "./Portrait";
import { Pace, useFootsteps } from "./Footsteps";
import { ghosts, huntPaces, evidence, type Ghost } from "../lib/ghosts";
import { matches, type Journal } from "../lib/journal";
import { Clue, type Controls } from "./Evidence";

function sightLabel(g: Ghost) {
  switch (g.name) {
    case "The Mimic":
      return "Varies on sight";
    case "Dayan":
      return "Sight boost beyond 10 m";
    case "Kormos":
      return "Sees movement within 5 m";
    case "Aswang":
      return "Rapid sight acceleration";
    default:
      return g.accelerates ? "Speeds up on sight" : "No sight acceleration";
  }
}

function GhostClues({ g, j }: { g: Ghost; j?: Journal }) {
  return (
    <span className={j ? "clues" : "guideEvidence"}>
      {g.clues.map((k) => (
        <span className={j?.marks[k] === 1 ? "confirmed" : j?.marks[k] === -1 ? "absent" : ""} key={k}>
          <Clue id={k} />
          {!j && evidence[k]}
        </span>
      ))}
      {g.name === "The Mimic" && (
        <span>
          {j && "+"}
          <Clue id="orb" />
          {!j && "Extra Ghost Orbs"}
        </span>
      )}
    </span>
  );
}
export function GhostDetail({
  g,
  j,
  change,
  close,
  blinking,
  guide,
}: { g: Ghost; close: () => void; blinking: boolean; guide: boolean } & Controls) {
  const blink = huntBlink(g.name);
  const excluded = j.excluded.includes(g.name);
  return (
    <>
      <div className="detailHeading">
        <Portrait g={g} blinking={blinking} detail />
        <div>
          <h2>{g.name}</h2>
          <small>
            {guide
              ? g.tell
              : matches(g, j)
                ? "Possible ghost"
                : excluded
                  ? "Ruled out manually"
                  : "Doesn’t match filters"}
          </small>
        </div>
      </div>
      <div className="facts">
        <div>
          <Footprints />
          Base speed{" "}
          <b>
            {g.speed}
            {g.speed !== "Varies" && " m/s"}
          </b>
        </div>
        <div>
          <Eye />
          Speeds up on sight <b>{g.name === "The Mimic" ? "Varies" : g.accelerates ? "Yes" : "No"}</b>
        </div>
        <div>
          <HeartPulse />
          Hunt sanity <b>{g.hunt}</b>
        </div>
      </div>
      <h4>
        <EyeClosed />
        Hunt blinking
      </h4>
      <p>
        <b>{blink.label}.</b> {blink.description}
      </p>
      <h4>Field test</h4>
      <p>{g.test}</p>
      <h4>Evidence</h4>
      {g.clues.map((k) => (
        <div key={k} className="line info">
          <Clue id={k} />
          {evidence[k]}
          {g.forced === k && <small>Forced at 1–2 evidence</small>}
        </div>
      ))}
      {g.name === "The Mimic" && (
        <div className="line info">
          <Clue id="orb" />
          Ghost Orbs <small>Extra, even at zero</small>
        </div>
      )}
      {!guide && (
        <div className="actions">
          <button
            onClick={() => {
              change({ field: "exclude", key: g.name, value: !excluded });
              close();
            }}
          >
            {excluded ? <Undo2 /> : <X />}
            {excluded ? "Restore" : "Rule out"}
          </button>
          <button
            className="primary"
            onClick={() => {
              change({ field: "pick", value: j.pick === g.name ? "" : g.name });
              close();
            }}
          >
            <Pin />
            {j.pick === g.name ? "Unpin" : "Pin ghost"}
          </button>
        </div>
      )}
    </>
  );
}

type Props = Controls & {
  detail: (g: Ghost) => void;
  list: boolean;
  setList: (list: boolean) => void;
  guide?: boolean;
  blinking: boolean;
  toggleBlinks: () => void;
  art: boolean;
};
export function Ghosts({ j, change, detail, list, setList, guide, blinking, toggleBlinks, art }: Props) {
  const player = useFootsteps();
  const [query, search] = useState("");
  const [show, setShow] = useState(false);
  const remaining = ghosts.filter((g) => matches(g, j));
  const visible = ghosts.filter(
    (g) =>
      (guide || remaining.includes(g) || show || j.excluded.includes(g.name)) &&
      g.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    if (player.playing && !visible.some((g) => player.playing.startsWith(g.name + " "))) player.stop();
  }, [visible, player]);
  const pinned = ghosts.find((g) => g.name === j.pick);
  return (
    <section className="results" id="results">
      <div className="resultHead">
        <h2>
          <GhostIcon />
          {guide ? "Cheat sheet" : "Ghosts"}
        </h2>
        {!guide && (
          <span className="pill" aria-live="polite">
            {remaining.length} remaining
          </span>
        )}
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search ghosts"
            placeholder="Search ghosts..."
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {art && (
          <button
            className="blinkToggle"
            aria-pressed={blinking}
            title={blinking ? "Pause portrait blinking" : "Play portrait blinking"}
            onClick={toggleBlinks}
          >
            {blinking ? <Pause /> : <Play />}
            <span>Blinks</span>
          </button>
        )}
        <div className="views">
          <button title="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
            <LayoutGrid />
          </button>
          <button title="List view" aria-pressed={list} onClick={() => setList(true)}>
            <List />
          </button>
        </div>
      </div>
      {!guide && pinned && (
        <div className="pinned">
          <button onClick={() => detail(pinned)}>
            <Pin />
            {j.pick} {remaining.includes(pinned) ? "" : "· Check filters"}
          </button>
          <button
            className="plain right"
            title="Unpin"
            onClick={() => change({ field: "pick", value: "" })}
          >
            <X />
          </button>
        </div>
      )}
      {!guide && remaining.length < ghosts.length && (
        <div className="filterbar">
          <button onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} filtered ghosts</button>
          <button onClick={() => change({ field: "clear" })}>Clear filters</button>
        </div>
      )}
      {!guide && !remaining.length && <p>No ghosts match. Undo exclusions or check your evidence.</p>}
      {player.failed && <p role="alert">Couldn’t play footsteps. Check audio access and try again.</p>}
      <div className={"cards" + (list ? " list" : "")}>
        {visible.map((g) => {
          const excluded = !guide && j.excluded.includes(g.name);
          const inactive = !guide && !remaining.includes(g);
          return (
            <article
              key={g.name}
              className={
                (inactive ? "inactive " : "") +
                (excluded ? "excluded " : "") +
                (!guide && j.pick === g.name ? "chosen" : "")
              }
            >
              <button className="card" onClick={() => detail(g)} aria-label={"View " + g.name}>
                <Portrait g={g} blinking={blinking && !inactive} />
                <span className="cardbody">
                  <strong>{g.name}</strong>
                  {j.mode && !guide ? (
                    <GhostClues g={g} j={j} />
                  ) : (
                    <span className="tell">{g.tell}</span>
                  )}
                </span>
              </button>
              <div className="movement">
                <div className="pace">
                  {g.name === "The Mimic" ? (
                    <b>Copies other ghosts</b>
                  ) : (
                    <>
                      {huntPaces(g, guide ? 3 : j.mode).map((speed) => (
                        <Pace key={speed} name={g.name} speed={speed} player={player} />
                      ))}
                      <span>m/s</span>
                    </>
                  )}
                </div>
                <span className={"sight " + (g.accelerates ? "" : "fixed")}>
                  <Eye />
                  {sightLabel(g)}
                </span>
                <span
                  className={
                    "blinkInfo" +
                    (g.name === "Obake" ||
                    g.name === "Phantom" ||
                    g.name === "Oni" ||
                    g.name === "Deogen"
                      ? " special"
                      : "")
                  }
                  title={huntBlink(g.name).description}
                >
                  <EyeClosed />
                  {huntBlink(g.name).label}
                </span>
              </div>
              <div className="field">
                {guide && <GhostClues g={g} />}
                <span className="snippet">{g.test}</span>
                {(guide || j.mode > 0) && (
                  <span className="threshold">
                    <HeartPulse />
                    Hunt · {g.hunt}
                    {g.forced &&
                      (guide || j.mode === 1 || j.mode === 2) &&
                      " · Forced " + evidence[g.forced]}
                  </span>
                )}
              </div>
              {!guide && (
                <button
                  className="exclude plain"
                  title={(excluded ? "Restore " : "Rule out ") + g.name}
                  onClick={() => change({ field: "exclude", key: g.name, value: !excluded })}
                >
                  {excluded ? <Undo2 /> : <X />}
                </button>
              )}
            </article>
          );
        })}
      </div>
      {!visible.length && query && <button onClick={() => search("")}>No results · Clear search</button>}
    </section>
  );
}
