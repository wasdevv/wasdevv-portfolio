"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language-provider"

// Tag lists show at most MAX_TAGS; the rest collapse into one "+N" button that
// expands them in place (and a "Show less" button collapses them again).

export const MAX_TAGS = 8

export function limitTags(list: string[], max = MAX_TAGS) {
  // Collapsing a single tag into "+1" saves nothing, so allow max + 1.
  return list.length <= max + 1 ? { shown: list, rest: [] as string[] } : { shown: list.slice(0, max), rest: list.slice(max) }
}

const toggleClass =
  "cursor-pointer transition-colors hover:border-hp-violet/60 hover:text-hp-lilac focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hp-violet"

export function MoreTags({ rest, className }: { rest: string[]; className: string }) {
  const [open, setOpen] = useState(false)
  const less = useLanguage().t.home.experience.showLess
  if (rest.length === 0) return null
  if (open)
    return (
      <>
        {rest.map((tag) => (
          <li key={tag} className={className}>
            {tag}
          </li>
        ))}
        <li className="contents">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-expanded="true"
            className={`${className} ${toggleClass}`}
          >
            {less}
          </button>
        </li>
      </>
    )
  return (
    <li className="contents">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded="false"
        title={rest.join(", ")}
        className={`${className} ${toggleClass}`}
      >
        <span aria-hidden="true">+{rest.length}</span>
        <span className="sr-only">Show {rest.length} more: {rest.join(", ")}</span>
      </button>
    </li>
  )
}
