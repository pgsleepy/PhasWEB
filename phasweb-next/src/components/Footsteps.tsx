import { Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { previewTimes, stepInterval } from "../lib/footsteps";

async function loadSteps(ctx: AudioContext) {
  return Promise.all(
    [0, 1].map(async (id) => {
      const response = await fetch("/audio/step" + id + ".wav");
      if (!response.ok) throw Error("Sample unavailable");
      return ctx.decodeAudioData(await response.arrayBuffer());
    }),
  );
}

export function useFootsteps() {
  const context = useRef<AudioContext | null>(null);
  const samples = useRef<Promise<AudioBuffer[]> | null>(null);
  const sources = useRef<AudioBufferSourceNode[]>([]);
  const current = useRef(0);
  const [playing, setPlaying] = useState("");
  const [failed, setFailed] = useState(false);
  function stop() {
    current.current++;
    for (const node of sources.current) node.stop();
    sources.current = [];
    setPlaying("");
  }
  useEffect(
    () => () => {
      current.current++;
      void context.current?.close();
      context.current = null;
      samples.current = null;
    },
    [],
  );
  async function play(id: string, speed: number) {
    stop();
    setFailed(false);
    if (playing === id) return;
    const ticket = current.current;
    setPlaying(id);
    try {
      const ctx = (context.current ??= new AudioContext());
      await ctx.resume();
      if (ticket !== current.current) return;
      const buffers = await (samples.current ??= loadSteps(ctx));
      if (ticket !== current.current) return;
      // Schedule the whole preview on the audio clock so switching tabs cannot slow it down.
      const start = ctx.currentTime + 0.035;
      const volume = ctx.createGain();
      volume.gain.value = 0.65;
      volume.connect(ctx.destination);
      for (const [i, t] of previewTimes(speed).entries()) {
        const source = ctx.createBufferSource();
        source.buffer = buffers[i % buffers.length];
        source.connect(volume);
        source.start(start + t);
        sources.current.push(source);
      }
      sources.current.at(-1)!.onended = () => {
        if (ticket === current.current) {
          sources.current = [];
          setPlaying("");
        }
      };
    } catch {
      if (ticket !== current.current) return;
      samples.current = null;
      stop();
      setFailed(true);
    }
  }
  return { playing, play, failed, stop };
}
export type Player = ReturnType<typeof useFootsteps>;
export function Pace({ player, name, speed }: { player: Player; name: string; speed: number }) {
  const id = name + " " + speed;
  const active = player.playing === id;
  const label = (active ? "Stop " : "Play ") + name + " footsteps at " + speed + " m/s";
  return (
    <button
      className="listen"
      aria-pressed={active}
      aria-label={label}
      title={label + " · " + stepInterval(speed).toFixed(3) + " s/step"}
      onClick={() => player.play(id, speed)}
    >
      {active ? <Square fill="currentColor" /> : <Volume2 />}
      {speed}
    </button>
  );
}
