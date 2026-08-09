import { addDays, addMonths, setDate, setHours, setMilliseconds, setMinutes, setSeconds } from "date-fns";
import type { ScheduleConfig } from "./types";

export function computeNextRun(schedule: ScheduleConfig, from: Date = new Date()): Date {
  const [hoursStr, minutesStr] = schedule.time.split(":");
  const hours = Number(hoursStr) || 9;
  const minutes = Number(minutesStr) || 0;
  const atTime = (date: Date) => setMilliseconds(setSeconds(setMinutes(setHours(date, hours), minutes), 0), 0);

  if (schedule.frequency === "daily") {
    let candidate = atTime(from);
    if (candidate <= from) candidate = addDays(candidate, 1);
    return candidate;
  }

  if (schedule.frequency === "weekly") {
    let candidate = atTime(from);
    const dayDiff = (schedule.dayOfWeek - candidate.getDay() + 7) % 7;
    candidate = addDays(candidate, dayDiff);
    if (candidate <= from) candidate = addDays(candidate, 7);
    return candidate;
  }

  let candidate = atTime(setDate(from, schedule.dayOfMonth));
  if (candidate <= from) candidate = addMonths(candidate, 1);
  return candidate;
}
