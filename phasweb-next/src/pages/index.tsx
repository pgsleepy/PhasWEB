import { useRouter } from "next/router";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  BookMarked,
  Layers,
  RotateCcw,
  Settings,
  Skull,
  Users,
  X,
  ChevronDown,
  Timer,
  Lightbulb,
} from "lucide-react";
import { useJournal } from "../lib/useJournal";
import { modes } from "../lib/journal";
import type { Ghost } from "../lib/ghosts";
import { Atmosphere } from "../components/Atmosphere";
import { JournalHelp, ZeroEvidenceGuide } from "../components/InvestigationHelp";
import { SiteHead } from "../components/SiteHead";
import { EvidencePanel } from "../components/Evidence";
import { Ghosts, GhostDetail } from "../components/Ghosts";
import { TapTempo, Timers } from "../components/Tools";
import { Multiplayer } from "../components/Multiplayer";

function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <button className="plain dismiss" title="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}

type Panel = "room" | "settings" | "tools" | "reset" | "thanks" | Ghost | null;
export default function Home() {
  const router = useRouter();
  const room = useJournal();
  const { journal: j, change, view, error, setError, offline } = room;
  const [panel, setPanel] = useState<Panel>(null);
  const guide = router.pathname === "/ghost-guide";
  const zeroGuide = router.pathname === "/zero-evidence";
  const journal = !guide && !zeroGuide;
  const [caseNumber, setCaseNumber] = useState(0);
  const [list, setList] = useState(true);
  const [art, setArt] = useState(true);
  const [blinking, setBlinking] = useState(false);
  const [atmosphere, setAtmosphere] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setReducedMotion(motion.matches);
      setBlinking(!motion.matches && localStorage.getItem("blinks") !== "false");
    }
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  function toggleBlinks() {
    localStorage.setItem("blinks", String(!blinking));
    setBlinking(!blinking);
  }
  const [invite, setInvite] = useState("");
  const [lastMode, setLastMode] = useState(3);
  useEffect(() => {
    if (view?.waiting) setPanel("room");
  }, [view?.waiting]);
  const pending = view?.players.some((p) => p.waiting);
  useEffect(() => {
    const code = new URLSearchParams(location.search).get("room");
    if (code !== null) {
      setInvite(code.slice(0, 6).toUpperCase());
      setPanel("room");
      void router.replace(router.pathname, undefined, { shallow: true });
    }
    setArt(localStorage.getItem("art") !== "false");
    setAtmosphere(localStorage.getItem("atmosphere") !== "false");
    setList(localStorage.getItem("list") !== "false");
  }, []);
  useEffect(() => {
    if (j.mode) setLastMode(j.mode);
  }, [j.mode]);
  function close() {
    setPanel(null);
    setError("");
  }
  function reset() {
    change({ field: "reset" });
    setCaseNumber((n) => n + 1);
    close();
  }
  const controls = { j, change };
  const timerPanel = <Timers {...controls} offset={room.offset} />;
  const warning = error || (offline ? "Connection lost. Retrying…" : "");
  const notice = warning && (
    <button className="notice" onClick={() => setError("")}>
      {warning}
    </button>
  );
  return (
    <div className={art ? "app" : "app noArt"}>
      <SiteHead path={guide ? "/ghost-guide" : zeroGuide ? "/zero-evidence" : "/"} />
      <header>
        <div className="shell bar">
          <Link className="brand plain" href="/" aria-label="PhasWEB journal">
            <img alt="" src="/mark.svg" />
            Phas<span>WEB</span>
          </Link>
          <nav>
            <Link href="/" aria-current={journal ? "page" : undefined}>
              <BookOpen />
              Journal
            </Link>
            <Link href="/ghost-guide" aria-current={guide ? "page" : undefined}>
              <BookMarked />
              Ghost Guide
            </Link>
            <button onClick={() => setPanel("tools")}>
              <Timer />
              Tools
            </button>
          </nav>
          <button className="primary room right" onClick={() => setPanel("room")}>
            <Users />
            {view ? view.code : "Multiplayer"}
            {pending && <i />}
          </button>
          <button className="settings" title="Settings" onClick={() => setPanel("settings")}>
            <Settings />
          </button>
        </div>
      </header>
      {!panel && notice}
      <div className="banner">
        {atmosphere && !reducedMotion && <Atmosphere />}
        <div className="shell hero">
          <h1>
            {guide ? "Phasmophobia Ghost Guide" : zeroGuide ? "0 Sanity / 0 Evidence" : "Phasmophobia Journal"}
          </h1>
          {zeroGuide ? (
            <div>
              <button
                className="primary"
                onClick={() => {
                  if (j.mode) change({ field: "mode", value: 0 });
                  void router.push("/");
                }}
              >
                <Skull />
                {view && j.mode ? "Switch room to 0 evidence" : "Open 0 evidence journal"}
              </button>
            </div>
          ) : guide ? (
            <p>
              Tap a speed to hear footsteps. <Link href="/zero-evidence">Playing with no evidence?</Link>
            </p>
          ) : (
            <div className="caseActions">
              <label className="select">
                <Layers />
                {j.mode} Evidence
                <ChevronDown />
                <select
                  value={j.mode}
                  aria-label="Evidence count"
                  onChange={(e) => change({ field: "mode", value: +e.target.value })}
                >
                  {[3, 2, 1, 0].map((n) => (
                    <option key={n} value={n}>
                      {n ? n + " Evidence · " : ""}
                      {modes[n]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="zero"
                aria-pressed={!j.mode}
                onClick={() => change({ field: "mode", value: j.mode ? 0 : lastMode })}
              >
                <Skull />0 Sanity / 0 Evidence
              </button>
              <button className="reset right" title="Reset journal" onClick={() => setPanel("reset")}>
                <RotateCcw />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <main className={"shell" + (guide ? " guide" : "")}>
        {journal && (
          <aside key={j.mode}>
            {j.mode < 3 && (
              <a href="#results" className="jump">
                Jump to ghosts
              </a>
            )}
            <EvidencePanel {...controls} />
            {timerPanel}
          </aside>
        )}
        {zeroGuide ? (
          <>
            <div className="huntTools">
              <TapTempo />
              {timerPanel}
            </div>
            <ZeroEvidenceGuide />
          </>
        ) : (
          <Ghosts
            key={String(guide) + caseNumber + j.mode}
            {...controls}
            detail={setPanel}
            guide={guide}
            art={art}
            blinking={art && blinking}
            toggleBlinks={toggleBlinks}
            list={list}
            setList={(v) => {
              localStorage.setItem("list", String(v));
              setList(v);
            }}
          />
        )}
      </main>
      {journal && <JournalHelp />}
      <footer>
        <div className="shell credits">
          <span>
            Made by{" "}
            <a href="https://github.com/pgsleepy" target="_blank" rel="noopener noreferrer">
              PGSleepy
            </a>
          </span>
          <a
            className="repoLink"
            href="https://github.com/pgsleepy/PhasWEB"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PhasWEB repository on GitHub"
            title="PhasWEB repository on GitHub"
          >
            <img src="/github.svg" alt="" width="22" height="22" />
          </a>
          <small>
            © 2023–2026 PhasWEB · Fan-made Phasmophobia companion, unaffiliated with Kinetic Games.
          </small>
          <button className="plain right" onClick={() => setPanel("thanks")}>
            Special thanks
          </button>
        </div>
      </footer>
      {panel && (
        <Modal
          close={() => {
            if (view?.waiting) room.leave();
            close();
          }}
        >
          {panel === "room" && <Multiplayer room={room} close={close} invite={invite} />}
          {panel === "thanks" && (
            <>
              <h2>Special thanks</h2>
              <p>
                Thanks to <strong>edzown</strong> for the ideas and encouragement.
              </p>
              <h4>Early alpha testers</h4>
              <p>
                <strong>HeadBodyScript</strong> for supporting PhasWEB from the start,{" "}
                <strong>NikaWarrior</strong> for ideas and corrections, and <strong>Critly</strong> for
                testing early builds.
              </p>
            </>
          )}
          {panel === "tools" && (
            <>
              <h2>Investigation tools</h2>
              {timerPanel}
              <TapTempo />
            </>
          )}
          {panel === "settings" && (
            <>
              <h2>
                <Settings />
                Settings
              </h2>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={art}
                  onChange={() => {
                    localStorage.setItem("art", String(!art));
                    setArt(!art);
                  }}
                />
                Show ghost portraits
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={atmosphere && !reducedMotion}
                  disabled={reducedMotion}
                  onChange={() => {
                    localStorage.setItem("atmosphere", String(!atmosphere));
                    setAtmosphere(!atmosphere);
                  }}
                />
                Animate fog and orbs{reducedMotion && " (off for reduced motion)"}
              </label>
              <h4>
                <Lightbulb />
                Using the journal
              </h4>
              <p>Click evidence to confirm it. Right-click or use × to rule it out. Repeat to undo.</p>
              <p>
                Tap a speed for a local footstep preview at 100% ghost speed. Tap again to stop. Open a
                portrait to pin a suspect, or use × to rule it out.
              </p>
              <p>
                Changing evidence count keeps your findings. Zero mode only uses orbs and hunt behavior.
                Reset starts a fresh case on the same difficulty. In a room, both affect everyone.
              </p>
              <small>Unofficial Phasmophobia companion · 30 ghosts</small>
            </>
          )}
          {panel === "reset" && (
            <>
              <h2>Reset journal?</h2>
              <p>
                Clear findings, pins and timers {view ? "for everyone in this room" : "for this case"}.
                Your evidence mode stays the same.
              </p>
              <div className="actions">
                <button onClick={close}>Cancel</button>
                <button className="primary" onClick={reset}>
                  Reset journal
                </button>
              </div>
            </>
          )}
          {typeof panel === "object" && (
            <GhostDetail
              blinking={art && blinking}
              guide={guide}
              {...controls}
              g={panel}
              close={close}
            />
          )}
          {notice}
        </Modal>
      )}
    </div>
  );
}
