import { useEffect, useRef } from "react";
import { huntBlink } from "../lib/blinks";
import { ghosts, type Ghost } from "../lib/ghosts";

function position(index: number) {
  return (index % 5) * 25 + "% " + Math.floor(index / 5) * 20 + "%";
}

export function Portrait({
  g,
  blinking,
  detail = false,
}: {
  g: Ghost;
  blinking: boolean;
  detail?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !blinking) return;
    const { duration, transitions, changes } = huntBlink(g.name).cycle;
    const alternatives = changes.length ? ghosts.filter((ghost) => ghost.portrait !== g.portrait) : [];
    let portrait = g.portrait;
    const frames = transitions.map(([time, on]) => {
      // Keep the new silhouette through the dim phase, then return on the next blink.
      if (on && changes.length) {
        portrait = g.portrait;
        if (changes.includes(time)) {
          const index = Math.floor(Math.random() * alternatives.length);
          portrait = alternatives.splice(index, 1)[0].portrait;
        }
      }
      return {
        offset: time / duration,
        opacity: on ? 1 : detail ? 0 : 0.31,
        easing: "step-end",
        ...(changes.length && {
          backgroundPosition: position(portrait),
          filter: portrait === g.portrait ? "saturate(.75)" : "brightness(1.35)",
        }),
      };
    });
    const options = {
      duration,
      iterations: Infinity,
      delay: detail || changes.length ? 0 : -(g.portrait * 337) % duration,
    };
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      animation?.cancel();
      if (entry.isIntersecting) animation = el.animate(frames, options);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [blinking, g, detail]);
  return (
    <span
      aria-hidden
      ref={ref}
      className="portrait"
      style={{ backgroundPosition: position(g.portrait) }}
    />
  );
}
