import { TutorShell } from '@/components/tutor/tutor-shell'

export default function TutorLayout({ children }: { children: React.ReactNode }) {
  return <TutorShell>{children}</TutorShell>
}
