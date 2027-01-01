const timeZone = "Europe/Berlin";
const dayMs = 24 * 60 * 60 * 1000;

function localDate(date: Date) {
  // Swedish dates have the ISO format.
  return date.toLocaleDateString("sv-SE", { timeZone });
}

function atLocalTime(date: string, time: string) {
  const utc = new Date(`${date}T${time}:00Z`);
  const offset = Date.parse(`${utc.toLocaleString("sv-SE", { timeZone }).replace(" ", "T")}Z`);
  return new Date(2 * utc.getTime() - offset);
}

export type DemoCalendar = ReturnType<typeof createDemoCalendar>;

/** Dates relative to today, moved away from weekends: past ones back, upcoming ones ahead. */
export function createDemoCalendar(now = new Date()) {
  const today = new Date(`${localDate(now)}T00:00:00Z`);

  function workday(daysFromToday: number) {
    const date = new Date(today.getTime() + daysFromToday * dayMs);
    const direction = daysFromToday < 0 ? -1 : 1;
    while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
      date.setUTCDate(date.getUTCDate() + direction);
    }
    return date.toISOString().slice(0, "YYYY-MM-DD".length);
  }

  return {
    dateIn: (days: number) => workday(days),
    timeIn: (days: number, time: string) => atLocalTime(workday(days), time),
    timeBefore: (days: number, time: string) => atLocalTime(workday(-days), time),
  };
}
