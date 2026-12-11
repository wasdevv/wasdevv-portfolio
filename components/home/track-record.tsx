"use client"

import Link from "next/link"
import { Fragment } from "react"
import { useLanguage } from "@/components/language-provider"

// The About's closing row: four columns of proof (systems built, problems
// solved, architecture decisions, measured results), one line of real work each.

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
        seg.startsWith("**") && seg.endsWith("**") ? (
          <strong key={i} className="font-semibold text-hp-fg">
            {seg.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{seg}</Fragment>
        ),
      )}
    </>
  )
}

// Hairlines: stacked on phones, 2×2 on tablets, one row of four from lg up.
const cellBorders = (i: number) =>
  [
    i > 0 ? "border-t" : "",
    i === 1 ? "sm:border-t-0" : "",
    i % 2 === 1 ? "sm:border-l sm:pl-6" : "",
    i >= 2 ? "lg:border-t-0" : "",
    i > 0 ? "lg:border-l lg:pl-6" : "",
  ].join(" ")

export function TrackRecord({ compact = false }: { compact?: boolean }) {
  const r = useLanguage().t.home.intro.record
  return (
    <div>
      <h3 className="sr-only">{r.label}</h3>
      <ol className="m-0 grid list-none grid-cols-1 border-t border-hp-line p-0 sm:grid-cols-2 lg:grid-cols-4">
        {r.items.map((item, i) => (
          <li key={item.title} className={`border-hp-line pr-5 ${compact ? "py-[1.8vh]" : "py-6"} ${cellBorders(i)}`}>
            <p className="m-0 flex items-baseline gap-2.5">
              <span className="font-plex-mono text-[12px] text-hp-muted">{item.kicker}</span>
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-hp-fg">{item.title}</span>
            </p>
            <p className="m-0 mt-1.5 text-[14px] leading-[1.55] text-hp-soft">
              <Rich text={item.summary} />
              {item.href ? (
                <>
                  {" "}
                  <Link
                    href={item.href}
                    className="whitespace-nowrap font-medium text-hp-violet underline-offset-4 hover:underline"
                  >
                    {item.link} →
                  </Link>
                </>
              ) : null}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
