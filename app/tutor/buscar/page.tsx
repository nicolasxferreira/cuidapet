import { SearchScreen } from '@/components/tutor/search-screen'
import type { ServiceCategory } from '@/lib/types'

const VALID: ServiceCategory[] = ['hospedagem', 'creche', 'cuidador', 'petsitter']

export default async function Page({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams
  const initial = VALID.includes(categoria as ServiceCategory) ? (categoria as ServiceCategory) : undefined
  return <SearchScreen key={initial ?? 'todos'} initialCategory={initial} />
}
