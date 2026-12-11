"use client"

import { CasePage } from "@/components/case/case-page"
import { useLanguage } from "@/components/language-provider"
import { howIWorkCase } from "@/lib/how-i-work-content"

export function HowIWorkView() {
  const { lang } = useLanguage()
  return <CasePage data={howIWorkCase[lang === "pt" ? "pt" : "en"]} />
}
