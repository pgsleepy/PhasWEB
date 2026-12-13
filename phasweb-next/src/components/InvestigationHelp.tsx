import Link from "next/link";
import { EyeClosed, Fingerprint, Flame, Footprints } from "lucide-react";
import { Pace, useFootsteps } from "./Footsteps";

export function JournalHelp() {
  return (
    <section className="shell journalHelp">
      <h2>Using the Phasmo helper</h2>
      <p>
        Mark clues in the evidence tracker to narrow down the ghost. Open the{" "}
        <Link href="/ghost-guide">Phasmophobia ghost guide</Link> to compare all ghosts side by side, or
        try the <Link href="/zero-evidence">0 sanity / 0 evidence guide</Link> for a hunt without clues.
      </p>
      <details>
        <summary>How does the ghost finder work on Nightmare and Insanity?</summary>
        <p>
          Choose 2 evidence for Nightmare or 1 evidence for Insanity. Leave uncertain clues blank.
          PhasWEB accounts for hidden and forced evidence, so you can narrow the list with ghost speed,
          line of sight and observations even when a clue is hidden.
        </p>
      </details>
      <details>
        <summary>How do I measure ghost speed and time hunts?</summary>
        <p>
          Open Tools and tap along with the footsteps to estimate speed in m/s. Compare the sound with a
          speed on a ghost’s row. Start the incense (smudge) timer when the ghost is affected and the
          hunt cooldown timer when a hunt ends.
        </p>
      </details>
      <details>
        <summary>Can my team share a Phasmophobia journal?</summary>
        <p>
          Open Multiplayer, create a room and send your teammates the invite link or room code. Everyone
          shares evidence, observations, timers and pinned ghosts. Search and layout stay personal.
        </p>
      </details>
    </section>
  );
}

export function ZeroEvidenceGuide() {
  const player = useFootsteps();
  return (
    <div className="fieldTests">
      <section className="panel">
        <h2>
          <Fingerprint />
          First checks at zero sanity
        </h2>
        <p>
          With no evidence, check the favorite room through a night vision camera. Only
          <b> The Mimic</b> can show Ghost Orbs at 0 evidence. It can copy another ghost’s behavior, so
          check again if two hunts seem to contradict each other.
        </p>
        <p>
          Lay salt across a narrow path. A disturbed pile rules out a <b>Wraith</b>. An untouched pile
          tells you little unless you saw the ghost cross it.
        </p>
      </section>
      <section className="panel">
        <h2>
          <Footprints />
          Compare ghost speeds
        </h2>
        <p>
          Listen before the ghost sees you. At 100% ghost speed, normal footsteps are about 1.7 m/s. A{" "}
          <b>Revenant</b> wanders at 1 m/s and sprints at 3 m/s when it detects a player. A <b>Moroi</b>{" "}
          starts at 2.25 m/s at 0 sanity.
        </p>
        <div className="pace">
          {[1, 1.7, 2.25, 3].map((speed) => (
            <Pace key={speed} player={player} name="ghost" speed={speed} />
          ))}
          m/s
        </div>
        {player.failed && <p role="alert">Couldn’t play footsteps. Check audio access and try again.</p>}
      </section>
      <section className="panel">
        <h2>
          <EyeClosed />
          Watch the hunt blinks
        </h2>
        <p>
          A <b>Phantom</b> stays invisible for long stretches. An <b>Oni</b> and a <b>Deogen</b> are both
          visible for much of the hunt, but the Deogen slows to a crawl up close. Watch for an
          <b> Obake</b> changing shape for a single blink.
        </p>
        <Link href="/ghost-guide">Compare blink and footstep previews in the ghost guide</Link>
      </section>
      <section className="panel">
        <h2>
          <Flame />
          Use the smudge timer
        </h2>
        <p>
          Start the incense timer when the ghost is affected. A natural hunt after 60–89 seconds suggests
          a <b>Demon</b>. Most ghosts need at least 90 seconds. A hunt before 180 seconds rules out a{" "}
          <b>Spirit</b>, but a late hunt alone proves little. Skip this test for cursed hunts.
        </p>
      </section>
    </div>
  );
}
