import { BookingsScreen } from '@/components/tutor/bookings-screen'

export default async function Page({ searchParams }: { searchParams: Promise<{ nova?: string }> }) {
  const { nova } = await searchParams
  return <BookingsScreen justCreated={nova === '1'} />
}
