"use client"

import { CasePage } from "@/components/case/case-page"
import { useLanguage } from "@/components/language-provider"
import { athenaArticle } from "@/lib/athena-article-content"

export function AthenaCostView() {
  const { lang } = useLanguage()
  return <CasePage data={athenaArticle[lang === "pt" ? "pt" : "en"]} />
}
