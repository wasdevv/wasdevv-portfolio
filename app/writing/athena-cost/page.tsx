import type { Metadata } from "next"
import { AthenaCostView } from "./view"

export const metadata: Metadata = {
  title: "How I cut Athena query cost by 57%",
  description: "Partitions that match real filters, Parquet, Iceberg compaction and per-workload limits: bytes scanned from 1.8 TB to 95 GB on a client's AWS lakehouse.",
}

export default function AthenaCostPage() {
  return <AthenaCostView />
}
