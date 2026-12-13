// Hunt timers in milliseconds, starting at the first flash after grace.
// https://phasmophobia.wattle.wiki/wiki/Hunt#Ghost_flickering
const standard = [600, 460, 1000, 820, 300, 480, 700, 820, 450, 360];
const short = [450, 400, 550, 600, 320, 480, 400, 550, 500, 300];
const flashes = [220, 180, 80, 280, 200, 160, 250, 180, 220, 100];
const shifts = new Set([12, 27, 39, 54, 62, 80, 105, 120]);

function pattern(intervals: number[], visible: number[], count: number, shapeshifts = false) {
  let time = 0;
  const events = new Map<number, boolean>();
  const changes: number[] = [];
  for (let i = 0; i < count; i++) {
    if (!events.has(time)) events.set(time, true);
    // An earlier flash ending during the next one turns both off.
    events.set(time + visible[i % visible.length], false);
    if (shapeshifts && shifts.has(i + 1)) changes.push(time);
    time += intervals[i % intervals.length];
  }
  // The last Oni flash can also end inside the first flash of the next cycle.
  for (const [end, on] of events) if (!on && end >= time) events.set(end - time, false);
  const transitions = [...events].filter(([t]) => t < time).sort(([a], [b]) => a - b);
  return { duration: time, transitions, changes };
}
const normal = pattern(standard, flashes, 10);
const phantom = pattern([1870, 1200, 1600, 1800, 1280, 1700, 1420, 2000, 1500, 1100], flashes, 10);
// Ten start intervals and thirteen visible durations realign after 130 flashes.
const oni = pattern(short, [280, 500, 460, 320, 260, 400, 340, 470, 300, 490, 240, 450, 340], 130);
const deogen = pattern(short, [220, 250, 210, 280, 230, 300, 240, 290, 210, 240, 280, 260, 270], 130);
const obake = pattern(standard, flashes, 130, true);

export function huntBlink(name: string) {
  switch (name) {
    case "Phantom":
      return {
        cycle: phantom,
        label: "Long gaps · 12–14% visible",
        description: "Often disappears for over a second between brief flashes.",
      };
    case "Oni":
      return {
        cycle: oni,
        label: "Long flashes · 55–63% visible",
        description: "Visible more often than hidden. Unlike a Deogen, it speeds up on sight.",
      };
    case "Deogen":
      return {
        cycle: deogen,
        label: "Short gaps · 53–56% visible",
        description: "Frequent flashes resemble an Oni. Look for the dramatic slowdown up close.",
      };
    case "Obake":
      return {
        cycle: obake,
        label: "Shifts for one blink",
        description:
          "Normal rhythm with a different shape for one flash. Watch around seven seconds after grace, then again later in the hunt.",
      };
    case "The Mimic":
      return {
        cycle: normal,
        label: "Copies blink pattern",
        description: "Copies the ghost it imitates. This preview shows the standard pattern.",
      };
    default:
      return {
        cycle: normal,
        label: "Standard blink · 31–33% visible",
        description: "Brief flashes with longer gaps. Visible about a third of the hunt.",
      };
  }
}
