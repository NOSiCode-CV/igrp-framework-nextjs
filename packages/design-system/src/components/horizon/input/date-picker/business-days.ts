import { addDays, isSameDay, isWeekend, startOfDay } from "date-fns"

/**
 * Working days between two dates, both included: Saturdays, Sundays and `holidays` do not count.
 * Bounds may come in either order; only the calendar day matters, not the time.
 */
export function igrpCountBusinessDays(a: Date, b: Date, holidays: Date[] = []): number {
  let day = startOfDay(a < b ? a : b)
  const last = startOfDay(a < b ? b : a)
  let count = 0
  while (day <= last) {
    if (!isWeekend(day) && !holidays.some((h) => isSameDay(h, day))) count++
    day = addDays(day, 1)
  }
  return count
}
