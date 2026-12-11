"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, Download, Lock } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useEnter } from "@/components/home/case-parts"
import { Rich, shell } from "@/components/home/rich"
import { WordReveal } from "@/components/home/word-reveal"
import { profile, projects } from "@/lib/portfolio-data"

// /resume in the case-page identity: big lilac title, mono labels, hairline
// rows with the label column on the left. The data is the homepage's own
// (experience, skills, education), so the two never drift apart.

const label = "m-0 font-jb text-[12px] uppercase tracking-[0.18em] text-hp-lilac-dim"
const row = "grid gap-x-12 gap-y-5 border-t border-hp-line py-10 lg:grid-cols-[30%_minmax(0,1fr)]"
const pill = "rounded-full border border-hp-line-2 px-3 py-1 font-plex-mono text-[13px] text-hp-lilac-soft"
/** Bullets shown per job: the featured ones, else the first three. */
const BULLETS = 3
/** Projects listed here; the rest live on /projects. */
const PROJECTS = 6

function splitCompany(company: string) {
  const m = company.match(/^(.*?)\s*\((.*)\)\s*$/)
  return m ? { name: m[1], note: m[2] } : { name: company, note: "" }
}

function Section({ id, n, title, children }: { id: string; n: string; title: string; children: React.ReactNode }) {
  const enter = useEnter()
  return (
    <motion.section {...enter} id={id} aria-labelledby={`${id}-title`} className={row}>
      <div>
        <p className={label}>{n}</p>
        <h2 id={`${id}-title`} className="m-0 mt-3 text-[28px] font-semibold leading-[1.15] tracking-[-0.03em] text-hp-fg">
          {title}
        </h2>
      </div>
      <div className="min-w-0">{children}</div>
    </motion.section>
  )
}

export function ResumeView() {
  const { t, lang } = useLanguage()
  const pt = lang === "pt"
  const h = t.home.hero
  const enter = useEnter()
  const jobs = t.home.experience.items
  const groups = t.home.skills.groups

  return (
    <div className="font-geist">
      <header className={`${shell} pb-16 pt-20 md:pt-28`}>
        <p className={`${label} mb-6`}>{t.resume.title}</p>
        <h1 className="m-0 text-[clamp(2.6rem,1.4rem+4vw,5rem)] font-medium leading-[0.98] tracking-[-0.04em] text-hp-lilac">
          {profile.name}
        </h1>
        <WordReveal
          as="p"
          text={`${h.roleAccent} *${h.roleRest}*`}
          className="m-0 mt-4 max-w-[30ch] text-[clamp(1.4rem,1rem+1.6vw,2.2rem)] leading-[1.2] tracking-[-0.02em] text-hp-lilac-soft"
        />
        <motion.div {...enter}>
          <p className="m-0 mt-8 max-w-[68ch] text-[17px] leading-[1.7] text-hp-lilac-soft">
            {h.pitch} {h.pitchMore}
          </p>
          <p className="m-0 mt-8 flex flex-wrap gap-x-2 font-jb text-[12px] uppercase tracking-[0.14em] text-hp-lilac-soft">
            {h.focus.split(/\s*·\s*/).map((m, i, all) => (
              <span key={m} className="whitespace-nowrap">
                {m}
                {i < all.length - 1 ? <span className="text-hp-lilac-dim"> ·</span> : null}
              </span>
            ))}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="/files/resume.pdf"
              download="washington-cardoso-resume.pdf"
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-md bg-hp-violet px-6 text-base font-semibold text-hp-violet-ink hover:bg-hp-lilac"
            >
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
              {t.resume.downloadCta}
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="group inline-flex min-h-[52px] items-center gap-2 rounded-md border border-hp-violet/40 bg-hp-bg px-6 text-base font-medium text-hp-lilac hover:border-hp-violet"
            >
              {h.emailMe}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <span className="flex flex-wrap gap-x-6 px-2">
              {[
                { label: "LinkedIn", href: profile.social.linkedin },
                { label: "GitHub", href: profile.social.github },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-jb text-[12px] uppercase tracking-[0.14em] text-hp-violet hover:text-hp-lilac"
                >
                  {l.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </span>
          </div>
        </motion.div>
      </header>

      <div className={`${shell} pb-24`}>
        <Section id="experience" n="01" title={t.home.experience.title}>
          <ol className="m-0 list-none p-0">
            {jobs.map((job) => {
              const { name, note } = splitCompany(job.company)
              const bullets = job.bullets.slice(0, job.featured ?? BULLETS)
              return (
                <li key={job.period + name} className="border-b border-hp-line py-8 first:pt-0 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="m-0 text-lg font-semibold tracking-[-0.01em] text-hp-fg">
                      {job.role} <span className="font-normal text-hp-soft">· {name}</span>
                    </h3>
                    <p className="m-0 font-plex-mono text-[13px] text-hp-muted">{job.period}</p>
                  </div>
                  {note ? <p className="m-0 mt-1 font-plex-mono text-[13px] text-hp-lilac-dim">{note}</p> : null}
                  {job.summary ? (
                    <p className="m-0 mt-3 max-w-[72ch] text-[15px] leading-relaxed text-hp-soft">{job.summary}</p>
                  ) : null}
                  {bullets.length ? (
                    <ul className="m-0 mt-4 flex max-w-[78ch] list-none flex-col gap-2 p-0 text-[15px] leading-relaxed text-hp-soft">
                      {bullets.map((b) => (
                        <li key={b} className="flex gap-3">
                          <span aria-hidden="true" className="font-plex-mono text-hp-lilac-dim">
                            —
                          </span>
                          <span>
                            <Rich text={b} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {job.stack ? (
                    <p className="m-0 mt-4 font-plex-mono text-[13px] leading-relaxed text-hp-muted">{job.stack}</p>
                  ) : null}
                  {job.links?.length ? (
                    <p className="m-0 mt-4 flex flex-wrap gap-x-6 gap-y-2">
                      {job.links.map((l) => (
                        <Link key={l.href} href={l.href} className="text-[15px] font-medium text-hp-violet underline-offset-4 hover:underline">
                          {l.label} →
                        </Link>
                      ))}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ol>
        </Section>

        <Section id="projects" n="02" title={t.resume.openSourceTitle}>
          <ul className="m-0 list-none p-0">
            {projects.slice(0, PROJECTS).map((project) => {
              const copy = t.projects.items[project.key]
              return (
                <li key={project.key} className="border-b border-hp-line py-6 first:pt-0 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="m-0 text-lg font-semibold tracking-[-0.01em] text-hp-fg">{project.name}</h3>
                    <p className="m-0 font-plex-mono text-[13px] text-hp-muted">{project.year}</p>
                  </div>
                  <p className="m-0 mt-2 max-w-[72ch] text-[15px] leading-relaxed text-hp-soft">
                    <Rich text={copy.summary} />
                  </p>
                  <p className="m-0 mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                    {project.repo ? (
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-jb text-[12px] uppercase tracking-[0.14em] text-hp-violet hover:text-hp-lilac"
                      >
                        GitHub
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-jb text-[12px] uppercase tracking-[0.14em] text-hp-muted">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {t.resume.privateRepoLabel}
                      </span>
                    )}
                    {project.site ? (
                      <a
                        href={project.site}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-jb text-[12px] uppercase tracking-[0.14em] text-hp-violet hover:text-hp-lilac"
                      >
                        {pt ? "Site" : "Live site"}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                    <span className="font-plex-mono text-[13px] text-hp-muted">{project.tags.join(" · ")}</span>
                  </p>
                </li>
              )
            })}
          </ul>
          {projects.length > PROJECTS ? (
            <Link href="/projects" className="mt-6 inline-block text-[15px] font-medium text-hp-violet underline-offset-4 hover:underline">
              {pt ? `Ver todos os ${projects.length} projetos →` : `See all ${projects.length} projects →`}
            </Link>
          ) : null}
        </Section>

        <Section id="skills" n="03" title={t.home.skills.title}>
          <dl className="m-0">
            {groups.map((g) => (
              <div
                key={g.label}
                className="grid gap-x-8 gap-y-2 border-b border-hp-line py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[180px_minmax(0,1fr)]"
              >
                <dt className="font-jb text-[12px] uppercase tracking-[0.14em] text-hp-lilac-dim sm:pt-1.5">{g.label}</dt>
                <dd className="m-0 flex flex-wrap gap-2">
                  {g.production.map((s) => (
                    <span key={s} className={pill}>
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" n="04" title={t.education.title.replace(/\*/g, "")}>
          <ul className="m-0 list-none p-0">
            {t.education.items.map((item) => (
              <li
                key={item.degree}
                className="grid gap-x-8 gap-y-1 border-b border-hp-line py-4 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div>
                  <p className="m-0 font-semibold text-hp-fg">{item.degree}</p>
                  <p className="m-0 mt-0.5 text-hp-soft">{item.school}</p>
                </div>
                {item.period ? (
                  <p className="m-0 font-plex-mono text-[13px] text-hp-muted sm:pt-1 sm:text-right">{item.period}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-12 gap-y-4 p-0">
            {t.spokenLanguages.items.map((l) => (
              <li key={l.language}>
                <p className="m-0 font-semibold text-hp-fg">{l.language}</p>
                <p className="m-0 mt-0.5 font-plex-mono text-[13px] text-hp-lilac-soft">{l.level}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
