import type { Metadata } from "next"
import { HowIWorkView } from "./view"

export const metadata: Metadata = {
  title: "How I work",
  description: "The engineering decisions behind the results: outbox, advisory locks, async exports, zero-downtime migrations and data layout, each with its trade-off.",
}

export default function HowIWorkPage() {
  return <HowIWorkView />
}
