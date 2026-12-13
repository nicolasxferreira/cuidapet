import { ProviderShell } from '@/components/prestador/provider-shell'

export default function PrestadorLayout({ children }: { children: React.ReactNode }) {
  return <ProviderShell>{children}</ProviderShell>
}
