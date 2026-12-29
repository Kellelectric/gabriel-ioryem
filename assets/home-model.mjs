// The numbers behind the homepage, kept apart from the page so they can be tested.

// One illustrated night. Minutes are counted from midnight; 24:00 and later is the next day.
export const MOMENTS = [
  { minute: 18 * 60 + 52, battery: 100 }, { minute: 19 * 60 + 12, battery: 99 }, { minute: 22 * 60 + 30, battery: 71 },
  { minute: 26 * 60 + 15, battery: 20 }, { minute: 28 * 60 + 5, battery: 46 }, { minute: 30 * 60 + 20, battery: 38 }
];

export function momentAt(position, cut = false) {
  const p = Math.min(MOMENTS.length - 1, Math.max(0, position)), i = Math.min(MOMENTS.length - 2, Math.floor(p)), t = p - i;
  const a = MOMENTS[i], b = MOMENTS[i + 1], minute = Math.round(a.minute + (b.minute - a.minute) * t) % 1440, battery = Math.round(a.battery + (b.battery - a.battery) * t);
  const clock = String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
  const source = p < .55 ? (cut ? "Grid off, battery at " + battery + "%" : "On the grid")
    : p < 2.8 ? "Battery at " + battery + "%" : p < 4.3 ? "Generator, battery at " + battery + "%" : p < 4.8 ? "Battery at " + battery + "%" : "Solar, battery at " + battery + "%";
  return { clock, source, battery };
}

const upToHalf = x => Math.max(0, Math.ceil(x * 2 - 1e-9) / 2);

/** Office hours in Abuja (UTC+1 all year): Monday to Friday 8 am to 5 pm, Saturday 10 am to 3 pm. */
export function officeAt(date) {
  const t = new Date(date.getTime() + 3600000), day = t.getUTCDay(), h = t.getUTCHours() + t.getUTCMinutes() / 60, [from, to] = day === 0 ? [0, 0] : day === 6 ? [10, 15] : [8, 17], clock = x => (x > 12 ? x - 12 : x) + (x >= 12 ? " pm" : " am");
  if (h >= from && h < to) return { open: true, text: `Office hours today run until ${clock(to)}` };
  if (h < from) return { open: false, text: `Office hours start at ${clock(from)} today. Leave a message now.` };
  return { open: false, text: "The office is closed now. Leave a message and we’ll reply on the next business day." };
}

// watts: running load. duty: share of the time it actually runs. fixedHours: used instead of duty for short jobs.
export function planFor(items, hours) {
  const watts = items.reduce((sum, i) => sum + i.watts, 0);
  const useKwh = items.reduce((sum, i) => sum + i.watts * (i.fixedHours ? Math.min(i.fixedHours, hours) : i.duty * hours), 0) / 1000;
  const kvaRaw = watts * 1.25 / 0.8 / 1000, kwhRaw = useKwh / 0.9 / 0.8;
  return { hours, watts, useKwh, kvaRaw, kwhRaw, kva: upToHalf(kvaRaw), kwh: upToHalf(kwhRaw), names: items.map(i => i.name) };
}
