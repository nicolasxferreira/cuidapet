import type { Metadata } from 'next'
import { SupportScreen } from '@/components/shared/support-screen'

export const metadata: Metadata = { title: 'Central de ajuda' }

export default function Page() {
  return <SupportScreen />
}
