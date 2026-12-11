import type { Metadata } from "next"
import { DataPlatformView } from "./view"

export const metadata: Metadata = {
  title: "Enterprise Data Lakehouse",
  description:
    "An AWS data lakehouse consolidating ERP, databases, CRM, APIs and SFTP files: S3, Glue with PySpark, Apache Iceberg, Airflow on MWAA and Athena.",
}

export default function DataPlatformPage() {
  return <DataPlatformView />
}
