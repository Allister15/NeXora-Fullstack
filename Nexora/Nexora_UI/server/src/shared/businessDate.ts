import { config } from "../config/env.js"

// Calendar-date helpers operating on UTC-midnight Date objects (DATE columns come
// back from Prisma as UTC midnight). "Today" is resolved in the business timezone
// (Asia/Manila) so day/week/month/year boundaries match the Spring Clock, not UTC.

const TZ = config.businessTimezone

// Today's calendar date in the business timezone, as a UTC-midnight Date.
export function businessToday(): Date {
  // en-CA formats as YYYY-MM-DD.
  const s = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  return new Date(`${s}T00:00:00.000Z`)
}

export function ymd(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function ym(d: Date): string {
  return d.toISOString().slice(0, 7)
}

export function yearOf(d: Date): number {
  return d.getUTCFullYear()
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 86_400_000)
}

export function addWeeks(d: Date, n: number): Date {
  return addDays(d, n * 7)
}

// Monday-start week (matches LocalDate.with(DayOfWeek.MONDAY)).
export function mondayOf(d: Date): Date {
  const dow = d.getUTCDay() // 0=Sun..6=Sat
  const offset = (dow + 6) % 7 // Mon=0
  return addDays(d, -offset)
}

export function firstOfMonth(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))
}

export function endOfMonth(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
}

export function addMonths(d: Date, n: number): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1))
}

export function firstOfYear(year: number): Date {
  return new Date(Date.UTC(year, 0, 1))
}

export function lastOfYear(year: number): Date {
  return new Date(Date.UTC(year, 11, 31))
}

export function withDayOfYear1(d: Date): Date {
  return firstOfYear(d.getUTCFullYear())
}

export function isAfter(a: Date, b: Date): boolean {
  return a.getTime() > b.getTime()
}

// Parses a stored DATE (already UTC midnight) — pass-through for clarity.
export function asDate(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}
