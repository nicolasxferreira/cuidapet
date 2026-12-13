import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Poppins, Nunito_Sans, JetBrains_Mono } from 'next/font/google'
import { ServiceWorkerRegister } from '@/components/pwa/sw-register'
import './globals.css'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-poppins' })
const nunito = Nunito_Sans({ subsets: ['latin'], variable: '--font-nunito' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'CuidaPet — Cuidado, confiança e tranquilidade',
  description:
    'Encontre hospedagem, creches, cuidadores e pet sitters verificados e acompanhe o diário de cuidados do seu pet em tempo real.',
  applicationName: 'CuidaPet',
  generator: 'v0.app',
  appleWebApp: { capable: true, title: 'CuidaPet', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#FF8A24',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${poppins.variable} ${nunito.variable} ${jetbrains.variable} bg-background`}>
      <body className="antialiased">
        {children}
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
