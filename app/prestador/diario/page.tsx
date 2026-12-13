import { ProviderDiary } from '@/components/prestador/provider-diary'

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string }> }) {
  const { b } = await searchParams
  return <ProviderDiary key={b ?? 'all'} initialId={b} />
}
