'use client'

import { useEffect, useState } from 'react'
import { Timer } from 'lucide-react'
import { formatCountdown, RESPONSE_WINDOW_MS } from '@/lib/format'

export function ResponseCountdown({ createdAt, label = 'Tempo para resposta' }: { createdAt: number; label?: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const left = createdAt + RESPONSE_WINDOW_MS - now
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-warning-container px-2.5 py-1 text-label-sm text-on-warning-container">
      <Timer className="size-3.5" aria-hidden="true" />
      {label}:{' '}
      <time className="font-mono font-semibold" suppressHydrationWarning>
        {left > 0 ? formatCountdown(left) : 'expirado'}
      </time>
    </span>
  )
}
