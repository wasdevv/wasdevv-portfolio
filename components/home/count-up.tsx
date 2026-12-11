/**
 * Metric value. It used to count up from 0, which showed wrong numbers
 * mid-animation ("0 review rounds", "35% to 36%") in screenshots and fast
 * scrolls; the final value is now rendered as-is, server-side included.
 */
export function CountUp({ text }: { text: string }) {
  return <span className="tabular-nums">{text}</span>
}
