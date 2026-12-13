import { Timer, Play, RotateCcw, Footprints, Flame, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import type { Controls } from "./Evidence";
import { tapInterval } from "../lib/footsteps";
import { timers } from "../lib/journal";

export function Timers({ j, change, offset }: { offset: number } & Controls) {
  const [now, setNow] = useState(0);
  const running = j.started.some(Boolean);
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now() + offset);
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running, offset]);
  return (
    <section className="panel timers">
      <h2>
        <Timer />
        Timers
      </h2>
      {timers.map((name, i) => {
        const start = j.started[i];
        const n = start ? Math.max(0, Math.floor((now - start) / 1000)) : 0;
        const Icon = i ? Clock : Flame;
        return (
          <div className="timer" key={name}>
            <div className="line">
              <Icon />
              {name}
              <b className="right">
                {String(Math.floor(n / 60)).padStart(2, "0")}:{String(n % 60).padStart(2, "0")}
              </b>
              <button title={"Start " + name} onClick={() => change({ field: "timer", value: i })}>
                <Play />
              </button>
              {start > 0 && (
                <button title={"Reset " + name} onClick={() => change({ field: "timer", value: ~i })}>
                  <RotateCcw />
                </button>
              )}
            </div>
            <div className="milestones">
              {(i ? [20, 25] : [60, 90, 180]).map((t, index) => (
                <span className={n >= t ? "passed" : ""} key={t}>
                  {(i ? ["Demon", "Normal"] : ["Demon", "Normal", "Spirit"])[index]} {t}s
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function TapTempo() {
  const [hits, setHits] = useState<number[]>([]);
  const seconds = tapInterval(hits);
  function hit() {
    const now = performance.now();
    setHits(now - (hits.at(-1) ?? 0) > 3000 ? [now] : [...hits.slice(-8), now]);
  }
  return (
    <section className="panel tempo">
      <h2>
        <Footprints />
        Footstep interval
      </h2>
      <p>Tap once per step before the ghost sees you. Pause for three seconds to start a new sample.</p>
      <output className="interval">
        {seconds === null ? (
          <span>{hits.length ? "Tap again for the interval" : "Waiting for taps"}</span>
        ) : (
          <>
            <b>{seconds.toFixed(3)} s/step</b>
            <span>≈ {(1 / (seconds + 0.075)).toFixed(2)} m/s</span>
          </>
        )}
      </output>
      <div className="line">
        <button className="primary" onClick={hit}>
          Tap footsteps
        </button>

        <button className="plain" title="Reset taps" onClick={() => setHits([])}>
          <RotateCcw />
        </button>
      </div>
    </section>
  );
}
