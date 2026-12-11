"use client"

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { usePrefersReducedMotion } from "./use-reduced-motion"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { WordReveal, italicWordClass, toWords } from "./word-reveal"
import { TrackRecord } from "./track-record"
import { DataPlatformDiagram } from "./data-platform-diagram"

// About, right after the hero. On desktop it is a 200vh scroll track with a
// sticky 100vh stage. The text is readable from the first frame (the statement
// only brightens from 45% as it scrolls; nothing is blurred); then (lg+) the
// text slides left and the technical skills come in on the right, group by
// group, scrubbed by the section's scroll progress.
// Phones get light whileInView reveals with the skills below the text;
// prefers-reduced-motion gets the final state with no sticky stage.

type Mode = "static" | "inview" | "scrub"

export function HomeIntro() {
  const reduce = usePrefersReducedMotion()
  const [mode, setMode] = useState<Mode>("static")

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)")
    const pick = () => setMode(reduce ? "static" : desktop.matches ? "scrub" : "inview")
    pick()
    desktop.addEventListener("change", pick)
    return () => desktop.removeEventListener("change", pick)
  }, [reduce])

  return mode === "scrub" ? <ScrubIntro /> : <FlowIntro animate={mode === "inview"} />
}

/* ---------- copy helpers ---------- */

const labelClass = "font-jb text-[12px] uppercase tracking-[0.18em] text-hp-lilac-dim"
/* ---------- desktop: sticky stage scrubbed by scroll ---------- */

/** Scroll-progress plan for the desktop stage. */
const STATEMENT: [number, number] = [0, 0.2]
const SHIFT: [number, number] = [0.2, 0.4]
const SKILLS: [number, number] = [0.3, 0.8]

/** Stage geometry (lg+): the final two-column grid, and where the text sat before the skills came in. */
const STAGE_MAX = 1680
const STAGE_PAD = 80
const SOLO_MAX = 1280
const SOLO_PAD = 160

function useSkillsStage() {
  // [skills shown (lg+), px the text starts to the right of its final column]
  const [stage, setStage] = useState<{ wide: boolean; shift: number }>({ wide: false, shift: 0 })
  useEffect(() => {
    const lg = window.matchMedia("(min-width: 1024px)")
    const measure = () => {
      const vw = document.documentElement.clientWidth
      const solo = Math.max(32, (vw - SOLO_MAX) / 2 + SOLO_PAD)
      const final = Math.max(STAGE_PAD, (vw - STAGE_MAX) / 2 + STAGE_PAD)
      setStage({ wide: lg.matches, shift: lg.matches ? Math.max(0, solo - final) : 0 })
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [])
  return stage
}

function ScrubIntro() {
  const { t } = useLanguage()
  const c = t.home.intro
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ["start start", "end end"] })
  // Passing the progress through a function transform keeps framer-motion off
  // its native ScrollTimeline path, which maps target offsets wrongly with this
  // sticky stage (words lit up, then faded back out further down).
  const p = useTransform(raw, (v) => v)
  const { wide, shift } = useSkillsStage()
  const textX = useTransform(p, SHIFT, [shift, 0])

  return (
    <section id="about" aria-labelledby="intro-label" className="relative z-10">
      <div ref={ref} className="h-[200vh]">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div
            className={`mx-auto flex h-full w-full flex-col pt-[var(--hp-nav-h,61px)] font-geist ${
              wide ? "max-w-[1680px] px-20" : "max-w-[1280px] px-8 lg:pl-40"
            }`}
          >
            <div
              className={`grid min-h-0 flex-1 items-center ${
                wide ? "grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-16" : ""
              }`}
            >
              <motion.div className="min-w-0 max-w-[760px]" style={wide ? { x: textX } : undefined}>
                <p id="intro-label" className={`mb-6 ${labelClass}`}>
                  {c.label}
                </p>
                <WordReveal
                  as="h2"
                  text={c.statement}
                  progress={p}
                  range={STATEMENT}
                  className="m-0 text-[clamp(1.6rem,min(2.9vw,5.4vh),3rem)] font-normal leading-[1.18] tracking-[-0.03em] text-hp-lilac"
                />

                <div className="mt-[4.5vh] max-w-[56ch] space-y-[1.6vh]">
                  {c.details.map((paragraph) => (
                    <p key={paragraph} className="m-0 text-[clamp(15px,1.85vh,17px)] leading-[1.6] text-hp-lilac-soft">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </motion.div>

              {wide ? <SkillsPanel progress={p} /> : null}
            </div>
          </div>
        </div>
      </div>
      {/* Below the stage: the data platform diagram, then the track record. */}
      <div
        className={`relative mx-auto -mt-[8vh] pb-8 ${wide ? "max-w-[1680px] px-20" : "max-w-[1280px] px-8 lg:pl-40"}`}
      >
        <DataPlatformDiagram />
        <TrackRecord />
      </div>
    </section>
  )
}

/* ---------- technical skills (right of the About on desktop, below it on phones) ---------- */

// "Used in production" shows by default; "Built with" sits behind Show all.
const chipProd = "rounded border border-hp-line-3 bg-hp-band px-2 py-[2px] text-hp-lilac"
const chipBuilt = "rounded border border-dashed border-hp-line-3 px-2 py-[2px] text-hp-lilac-soft"

function SkillsHeader({ showAll, onToggle }: { showAll: boolean; onToggle: () => void }) {
  const { t } = useLanguage()
  const s = t.home.skills
  const built = s.groups.reduce((n, g) => n + g.builtWith.length, 0)
  return (
    <div className="mb-[1.6vh] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h3 className={`m-0 ${labelClass}`}>
        {s.title} <span className="normal-case tracking-normal">· {showAll ? `${s.production} + ${s.builtWith}` : s.production}</span>
      </h3>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={showAll}
        className="cursor-pointer font-jb text-[12px] text-hp-lilac-soft underline decoration-hp-line-3 underline-offset-4 hover:text-hp-lilac"
      >
        {showAll ? t.home.experience.showLess : `${t.home.experience.showAll} (+${built} ${s.builtWith.toLowerCase()})`}
      </button>
    </div>
  )
}

/** A group row; its wrapper (the direct child of the <dl>) carries `groupRow`. */
const groupRow =
  "grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-4 border-t border-hp-line py-[1.1vh] last:border-b"

function SkillGroup({
  group,
  showAll,
}: {
  group: { label: string; production: string[]; builtWith: string[] }
  showAll: boolean
}) {
  const s = useLanguage().t.home.skills
  return (
    <>
      <dt className="pt-[3px] font-jb text-[12px] uppercase tracking-[0.08em] text-hp-lilac-soft">{group.label}</dt>
      <dd className="m-0 flex flex-wrap gap-1 font-plex-mono text-[12px] leading-snug [@media(max-height:800px)]:text-[11px]">
        {group.production.map((name) => (
          <span key={name} className={chipProd}>
            <span className="sr-only">{s.production}: </span>
            {name}
          </span>
        ))}
        {showAll
          ? group.builtWith.map((name) => (
              <span key={name} className={chipBuilt}>
                <span className="sr-only">{s.builtWith}: </span>
                {name}
              </span>
            ))
          : null}
      </dd>
    </>
  )
}

function SkillsPanel({ progress }: { progress: MotionValue<number> }) {
  const groups = useLanguage().t.home.skills.groups
  const [showAll, setShowAll] = useState(false)
  const [start, end] = SKILLS
  const win = 0.07
  const step = (end - start - win) / groups.length // the header takes the first slot
  return (
    <div className="min-w-0">
      <SlideIn progress={progress} from={start} to={start + win}>
        <SkillsHeader showAll={showAll} onToggle={() => setShowAll((v) => !v)} />
      </SlideIn>
      <dl className="m-0">
        {groups.map((g, i) => (
          <SlideIn
            key={g.label}
            progress={progress}
            from={start + (i + 1) * step}
            to={start + (i + 1) * step + win}
            className={groupRow}
          >
            <SkillGroup group={g} showAll={showAll} />
          </SlideIn>
        ))}
      </dl>
    </div>
  )
}

/** Enters from the right, scrubbed by scroll progress. */
function SlideIn({
  progress,
  from,
  to,
  className,
  children,
}: {
  progress: MotionValue<number>
  from: number
  to: number
  className?: string
  children: React.ReactNode
}) {
  const opacity = useTransform(progress, [from, to], [0, 1])
  const x = useTransform(progress, [from, to], [48, 0])
  return (
    <motion.div className={className} style={{ opacity, x }}>
      {children}
    </motion.div>
  )
}


/* ---------- phones and reduced motion: normal flow ---------- */

function FlowIntro({ animate }: { animate: boolean }) {
  const { t } = useLanguage()
  const c = t.home.intro
  const [showAll, setShowAll] = useState(false)
  const reveal = (delay = 0) =>
    animate
      ? {
          initial: { opacity: 0, y: 8 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.1 },
          transition: { duration: 0.25, ease: "easeOut" as const, delay: Math.min(delay, 0.1) },
        }
      : {}

  return (
    <section
      id="about"
      aria-labelledby="intro-label"
      className="relative z-10 mx-auto w-full max-w-[1280px] px-5 py-24 font-geist sm:px-8 md:py-32 lg:pl-40"
    >
      <p id="intro-label" className={`mb-6 ${labelClass}`}>
        {c.label}
      </p>
      <motion.h2
        {...reveal()}
        className="m-0 max-w-[24ch] text-[clamp(1.75rem,1rem+3vw,3rem)] font-normal leading-[1.2] tracking-[-0.03em] text-hp-lilac"
      >
        {toWords(c.statement).map((w, i) => (
          <span key={i}>
            {i > 0 && !w.glued ? " " : null}
            <span className={w.italic ? italicWordClass : ""}>{w.text}</span>
          </span>
        ))}
      </motion.h2>
      <div className="mt-10 max-w-[56ch] space-y-5">
        {c.details.map((paragraph, i) => (
          <motion.p key={paragraph} {...reveal(0.05 * i)} className="text-[16px] leading-[1.6] text-hp-lilac-soft">
            {paragraph}
          </motion.p>
        ))}
      </div>

      <div className="mt-16 max-w-[760px]">
        <motion.div {...reveal()}>
          <SkillsHeader showAll={showAll} onToggle={() => setShowAll((v) => !v)} />
        </motion.div>
        <dl className="m-0">
          {t.home.skills.groups.map((g, i) => (
            <motion.div key={g.label} {...reveal(0.04 * i)} className={groupRow}>
              <SkillGroup group={g} showAll={showAll} />
            </motion.div>
          ))}
        </dl>
      </div>

      <div className="mt-16">
        <DataPlatformDiagram />
      </div>
      <motion.div {...reveal()}>
        <TrackRecord />
      </motion.div>
    </section>
  )
}
