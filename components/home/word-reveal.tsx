"use client"

import { motion, useInView, useTransform, type MotionValue } from "framer-motion"
import { usePrefersReducedMotion } from "./use-reduced-motion"
import { useRef } from "react"

// Heading text shared by the homepage sections. Text is never blurred: in
// viewport mode the whole line does a short fade + 8px rise (250 ms) once it
// enters the screen; in scroll mode (`progress` + `range`) each word goes from
// 45% to full opacity. prefers-reduced-motion renders plain text.
// "*text*" marks italic serif words.

/** Start and end opacity of a word in scroll mode. */
const FROM = { opacity: 0.45 }
const TO = { opacity: 1 }
/** How many words are mid-transition at once (scroll mode). */
const SPREAD = 4

export const italicWordClass = "font-serif-i text-[1.08em] italic tracking-normal text-hp-violet"

type Word = { text: string; italic: boolean; glued: boolean }

export function toWords(text: string): Word[] {
  const words: Word[] = []
  text.split(/(\*[^*]+\*)/g).forEach((chunk) => {
    const italic = chunk.startsWith("*") && chunk.endsWith("*")
    const body = italic ? chunk.slice(1, -1) : chunk
    // Punctuation right after an italic run ("engineer,") stays attached to it.
    const glueFirst = !italic && body.length > 0 && !/^\s/.test(body) && words.length > 0
    body
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w, i) => words.push({ text: w, italic, glued: i === 0 && glueFirst }))
  })
  return words
}

type Tag = "h2" | "h3" | "p" | "span"

export function WordReveal({
  text,
  as: Tag = "span",
  className,
  progress,
  range = [0, 1],
  delay = 0,
}: {
  text: string
  as?: Tag
  className?: string
  /** Scroll progress to scrub against; omit to play once on entering the viewport. */
  progress?: MotionValue<number>
  /** Part of `progress` the whole reveal spans. */
  range?: [number, number]
  /** Extra delay in seconds (viewport mode). */
  delay?: number
}) {
  const reduce = usePrefersReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const words = toWords(text)

  const [start, end] = range
  const span = end - start
  const win = span * Math.min(0.5, SPREAD / words.length)
  const step = (span - win) / Math.max(1, words.length - 1)

  // Viewport mode: one short fade/rise for the whole line.
  const MotionTag = motion[Tag]
  const enter =
    reduce || progress
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
          transition: { duration: 0.25, ease: "easeOut" as const, delay: Math.min(delay, 0.1) },
        }

  return (
    <MotionTag ref={ref as React.Ref<never>} className={className} {...enter}>
      {words.map((w, i) => (
        <span key={i}>
          {i > 0 && !w.glued ? " " : null}
          {reduce ? (
            <span className={w.italic ? italicWordClass : undefined}>{w.text}</span>
          ) : progress ? (
            <ScrubWord
              progress={progress}
              from={start + i * step}
              to={start + i * step + win}
              className={w.italic ? italicWordClass : ""}
            >
              {w.text}
            </ScrubWord>
          ) : (
            <span className={w.italic ? italicWordClass : undefined}>{w.text}</span>
          )}
        </span>
      ))}
    </MotionTag>
  )
}

function ScrubWord({
  progress,
  from,
  to,
  className,
  children,
}: {
  progress: MotionValue<number>
  from: number
  to: number
  className: string
  children: string
}) {
  const opacity = useTransform(progress, [from, to], [FROM.opacity, TO.opacity])
  return (
    <motion.span className={`inline-block ${className}`} style={{ opacity }}>
      {children}
    </motion.span>
  )
}
