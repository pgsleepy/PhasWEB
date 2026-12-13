import {
  Activity,
  BookOpen,
  Check,
  CircleDotDashed,
  Fingerprint,
  Grip,
  Radio,
  Snowflake,
  X,
  ScanSearch,
  Footprints,
  Eye,
  RotateCcw,
} from "lucide-react";
import { evidence, clues, type Evidence } from "../lib/ghosts";
import {
  observationGroups,
  observations,
  sight,
  speeds,
  type Change,
  type Journal,
} from "../lib/journal";

const icons = {
  emf: Activity,
  uv: Fingerprint,
  dots: Grip,
  cold: Snowflake,
  orb: CircleDotDashed,
  writing: BookOpen,
  box: Radio,
};
export function Clue({ id }: { id: Evidence }) {
  const Icon = icons[id];
  return (
    <span className={"clue " + id} title={evidence[id]} role="img" aria-label={evidence[id]}>
      <Icon />
    </span>
  );
}

export type Controls = { j: Journal; change: (c: Change) => void };

export function EvidencePanel({ j, change }: Controls) {
  const count = clues.filter((k) => j.marks[k] === 1).length;
  function row(k: Evidence) {
    const status = j.marks[k] ?? 0;
    function mark(value: number) {
      change({ field: "mark", key: k, value: status === value ? 0 : value });
    }
    return (
      <div key={k} className={"row mark" + status}>
        <button
          className="label"
          onClick={() => mark(1)}
          onContextMenu={(e) => {
            e.preventDefault();
            mark(-1);
          }}
        >
          <Clue id={k} />
          {evidence[k]}
        </button>
        <button
          className="yes"
          title={"Confirm " + evidence[k]}
          aria-pressed={status === 1}
          onClick={() => mark(1)}
        >
          <Check />
        </button>
        <button
          className="no"
          title={"Rule out " + evidence[k]}
          aria-pressed={status === -1}
          onClick={() => mark(-1)}
        >
          <X />
        </button>
      </div>
    );
  }
  function choices(field: "speed" | "los", labels: string[]) {
    return (
      <div className="choices">
        {labels.map((label, i) => (
          <button
            key={i}
            aria-pressed={j[field] === i}
            onClick={() => change({ field, value: j[field] === i ? -1 : i })}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }
  function jump(id: string) {
    const target = document.getElementById(id);
    const sidebar = target?.closest("aside");
    if (target && sidebar && sidebar.scrollHeight > sidebar.clientHeight) {
      sidebar.scrollTop = target.offsetTop - 46;
    } else target?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      {j.mode > 0 && j.mode < 3 && (
        <div className="jumpbar">
          {["Evidence", "Hunt", "Observations"].map((text) => (
            <button key={text} onClick={() => jump(text)}>
              {text}
            </button>
          ))}
        </div>
      )}
      {j.mode > 0 && (
        <section id="Evidence" className="panel evidence">
          <h2>
            <Fingerprint />
            Evidence
            <span className="right counter">
              {count} <span>/ {j.mode}</span>
            </span>
          </h2>
          {clues.map(row)}
          {count > j.mode && <small>Extra orbs can indicate The Mimic.</small>}
          {j.mode < 3 && (
            <small>Rule out only what you know is absent. Hidden evidence is still possible.</small>
          )}
        </section>
      )}
      {j.mode < 3 && (
        <>
          <section id="Hunt" className="panel hunt">
            <h2>
              <ScanSearch />
              Hunt behavior
              <button
                className="plain right"
                title="Clear behavior and observations"
                onClick={() => change({ field: "clearBehavior" })}
              >
                <RotateCcw />
              </button>
            </h2>
            <h4>
              <Footprints />
              Base speed
            </h4>
            {choices("speed", speeds)}
            <small>Normal is about 1.7 m/s at 100% ghost speed.</small>
            <h4>
              <Eye />
              Line of sight
            </h4>
            {choices("los", sight)}

            {j.mode === 0 && (
              <>
                <h4>Check for The Mimic</h4>
                {row("orb")}
                <small>Only The Mimic shows orbs at zero evidence. It can copy other behaviors.</small>
              </>
            )}
          </section>
          <section id="Observations" className="panel observations">
            <h2>
              <Eye />
              Observations {j.tests.length > 0 && <span className="pill">{j.tests.length}</span>}
            </h2>
            <div className="checklist">
              {observationGroups.map((group) => (
                <div key={group.title}>
                  <h4>{group.title}</h4>
                  {group.ids.map((i) => {
                    const [label, target, positive] = observations[i];
                    const name = typeof target === "string" ? target : target.join(" / ");
                    return (
                      <button
                        key={i}
                        className="observation"
                        title={positive ? "Suggests " + name + " or The Mimic" : "Rules out " + name}
                        aria-pressed={j.tests.includes(i)}
                        onClick={() => change({ field: "test", key: i, value: !j.tests.includes(i) })}
                      >
                        <span>
                          <Check size={14} />
                        </span>
                        {label}
                        <small className={positive ? "supports" : "rules-out"}>{name}</small>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
