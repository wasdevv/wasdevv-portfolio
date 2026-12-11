import type { Metadata } from "next"
import { ResumeView } from "./view"

export const metadata: Metadata = {
  title: "Resume",
  description: "Experience, projects, skills and education, with a downloadable PDF.",
}

export default function ResumePage() {
  return <ResumeView />
}
