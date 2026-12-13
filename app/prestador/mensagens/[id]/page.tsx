import { MessagesScreen } from '@/components/shared/messages-screen'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <MessagesScreen role="prestador" bookingId={id} />
}
