import { TutorDiary } from '@/components/tutor/tutor-diary'

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string }> }) {
  const { b } = await searchParams
  return <TutorDiary key={b ?? 'all'} initialId={b} />
}
