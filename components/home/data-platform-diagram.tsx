"use client"

import Link from "next/link"
import { Fragment } from "react"
import { motion } from "framer-motion"
import { useLanguage } from "@/components/language-provider"
import { useEnter } from "./case-parts"

// The AWS data lakehouse as a left-to-right flow (stacked on phones):
// sources → ingestion → processing → lakehouse → consumption, with the
// cross-cutting services as one bar underneath. Full case at /data-platform.

type Stage = { n: string; title: string; nodes: string[]; layered?: boolean }

const copy = {
  en: {
    label: "Data platform · architecture",
    title: "AWS data lakehouse",
    note: "2.4 TB a day · 48 min to fresh data · 57% lower query cost",
    link: "Read the case",
    crossTitle: "Cross-cutting",
    stages: [
      { n: "01", title: "Data sources", nodes: ["ERP / Protheus", "PostgreSQL / MySQL", "CRM / APIs", "Operational events", "CSV / JSON / SFTP"] },
      { n: "02", title: "Ingestion", nodes: ["Airflow (MWAA)", "EventBridge", "SQS + DLQ", "Lambda / Python", "DynamoDB · state"] },
      { n: "03", title: "Processing", nodes: ["AWS Glue / PySpark", "Step Functions", "Data quality checks"] },
      { n: "04", title: "Data lake · S3", nodes: ["Bronze · immutable raw", "Silver · validated Iceberg", "Gold · business data products"], layered: true },
      { n: "05", title: "Consumption", nodes: ["Glue Data Catalog", "Amazon Athena", "BI / SQL / reports", "AI / Bedrock / NL-to-SQL"] },
    ] as Stage[],
    cross: ["Terraform / CloudFormation", "Secrets Manager / IAM / KMS", "CloudWatch"],
  },
  pt: {
    label: "Plataforma de dados · arquitetura",
    title: "Data lakehouse na AWS",
    note: "2,4 TB por dia · dado disponível em 48 min · custo de consulta 57% menor",
    link: "Ler o case",
    crossTitle: "Transversal",
    stages: [
      { n: "01", title: "Fontes", nodes: ["ERP / Protheus", "PostgreSQL / MySQL", "CRM / APIs", "Eventos operacionais", "CSV / JSON / SFTP"] },
      { n: "02", title: "Ingestão", nodes: ["Airflow (MWAA)", "EventBridge", "SQS + DLQ", "Lambda / Python", "DynamoDB · estado"] },
      { n: "03", title: "Processamento", nodes: ["AWS Glue / PySpark", "Step Functions", "Checks de qualidade"] },
      { n: "04", title: "Data lake · S3", nodes: ["Bronze · bruto imutável", "Silver · Iceberg validado", "Gold · produtos de dados"], layered: true },
      { n: "05", title: "Consumo", nodes: ["Glue Data Catalog", "Amazon Athena", "BI / SQL / relatórios", "IA / Bedrock / NL-to-SQL"] },
    ] as Stage[],
    cross: ["Terraform / CloudFormation", "Secrets Manager / IAM / KMS", "CloudWatch"],
  },
}

const node = "rounded-md border border-hp-line-2 bg-hp-band px-3 py-2 font-plex-mono text-[12px] leading-snug text-hp-soft"

function Arrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center py-1 text-hp-lilac-dim lg:px-1 lg:py-0">
      <span className="lg:hidden">↓</span>
      <span className="hidden lg:inline">→</span>
    </div>
  )
}

export function DataPlatformDiagram() {
  const { lang } = useLanguage()
  const c = copy[lang === "pt" ? "pt" : "en"]
  const enter = useEnter()

  return (
    <motion.figure {...enter} className="m-0 pb-10 pt-2" aria-labelledby="dp-diagram-title">
      <figcaption className="mb-6">
        <p className="m-0 font-jb text-[12px] uppercase tracking-[0.18em] text-hp-lilac-dim">{c.label}</p>
        <h3 id="dp-diagram-title" className="m-0 mt-2 text-xl font-semibold tracking-[-0.02em] text-hp-fg">
          {c.title}
        </h3>
        <p className="m-0 mt-1 font-plex-mono text-[13px] text-hp-muted">
          {c.note}
          <span aria-hidden="true"> · </span>
          <Link href="/data-platform" className="font-sans font-medium text-hp-violet underline-offset-4 hover:underline">
            {c.link} →
          </Link>
        </p>
      </figcaption>

      <ol className="m-0 grid list-none grid-cols-1 p-0 lg:grid-cols-[repeat(4,minmax(0,1fr)_auto)_minmax(0,1fr)]">
        {c.stages.map((stage, i) => (
          <Fragment key={stage.n}>
            {i > 0 ? (
              <li aria-hidden="true" className="contents">
                <Arrow />
              </li>
            ) : null}
            <li className="min-w-0 rounded-lg border border-hp-line p-3">
              <p className="m-0 mb-3 flex items-baseline gap-2">
                <span className="font-plex-mono text-[12px] text-hp-muted">{stage.n}</span>
                <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-hp-fg">{stage.title}</span>
              </p>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {stage.nodes.map((name, j) => (
                  <Fragment key={name}>
                    {stage.layered && j > 0 ? (
                      <li aria-hidden="true" className="text-center text-[11px] leading-none text-hp-lilac-dim">
                        ↓
                      </li>
                    ) : null}
                    <li className={node}>{name}</li>
                  </Fragment>
                ))}
              </ul>
            </li>
          </Fragment>
        ))}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed border-hp-line-3 p-3">
        <span className="mr-1 text-[13px] font-semibold uppercase tracking-[0.06em] text-hp-fg">
          <span className="mr-2 font-plex-mono text-[12px] font-normal normal-case tracking-normal text-hp-muted">06</span>
          {c.crossTitle}
        </span>
        {c.cross.map((name) => (
          <span key={name} className={node}>
            {name}
          </span>
        ))}
      </div>
    </motion.figure>
  )
}
