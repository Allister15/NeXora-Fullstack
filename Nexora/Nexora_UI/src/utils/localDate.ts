/**
 * Returns today's date in the browser's local calendar as an ISO-style
 * `YYYY-MM-DD` string — the value the backend stores in
 * {@code SaleTransaction.transactionDate} and matches against for the
 * "Today" period card and daily trend.
 *
 * Why not {@code new Date().toISOString().split("T")[0]}? Because
 * {@code toISOString()} always returns UTC. At 7:30 AM Manila on Dec 2,
 * the UTC date is still Dec 1 — so a sale recorded "today" by the user
 * ends up filed under yesterday, which is exactly the bug this util fixes.
 */
export function localISODate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
