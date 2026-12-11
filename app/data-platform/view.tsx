"use client"

import { CasePage } from "@/components/case/case-page"
import { useLanguage } from "@/components/language-provider"
import { lakehouseCase } from "@/lib/lakehouse-content"

export function DataPlatformView() {
  const { lang } = useLanguage()
  return <CasePage data={lakehouseCase[lang === "pt" ? "pt" : "en"]} />
}
