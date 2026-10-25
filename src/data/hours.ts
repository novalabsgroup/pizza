import { DAY_NAMES, HOURS } from "./menu";

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export interface OpenStatus {
  open: boolean;
  /** e.g. "Open now · until 22:30" or "Closed · opens Tuesday 17:00" */
  label: string;
}

/** Live open/closed status from the opening hours, in the visitor's local time. */
export function openStatus(now = new Date()): OpenStatus {
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const today = HOURS[day];
  if (today && minutes >= toMinutes(today[0]) && minutes < toMinutes(today[1])) {
    return { open: true, label: `Open now · until ${today[1]}` };
  }
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7;
    const h = HOURS[d];
    if (!h) continue;
    if (i === 0 && minutes >= toMinutes(h[0])) continue;
    const when = i === 0 ? "today" : i === 1 ? "tomorrow" : DAY_NAMES[d];
    return { open: false, label: `Closed · opens ${when} ${h[0]}` };
  }
  return { open: false, label: "Closed" };
}

/** Half-hour booking slots for a date, ending an hour before closing. */
export function slotsFor(date: Date): string[] {
  const h = HOURS[date.getDay()];
  if (!h) return [];
  const out: string[] = [];
  for (let m = toMinutes(h[0]); m <= toMinutes(h[1]) - 60; m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

/** Consecutive days with the same hours merged: "Tue – Thu · 17:00 – 22:30". */
export function hoursSummary(): string[] {
  const rows = hoursRows();
  const out: string[] = [];
  let i = 0;
  while (i < rows.length) {
    let j = i;
    while (j + 1 < rows.length && rows[j + 1].hours === rows[i].hours) j++;
    const name = (k: number) => rows[k].name.slice(0, 3);
    const days = i === j ? rows[i].name : `${name(i)} – ${name(j)}`;
    out.push(`${days} · ${rows[i].hours}`);
    i = j + 1;
  }
  return out;
}

/** Opening hours grouped into readable rows, Monday first. */
export function hoursRows() {
  const order = [1, 2, 3, 4, 5, 6, 0];
  return order.map((d) => ({ day: d, name: DAY_NAMES[d], hours: HOURS[d] ? `${HOURS[d]![0]} – ${HOURS[d]![1]}` : "Closed" }));
}
