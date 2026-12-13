import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CuidaPet',
    short_name: 'CuidaPet',
    description: 'Hospedagem, creches e cuidadores para o seu pet, com diário de cuidados em tempo real.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F5F5F5',
    theme_color: '#FF8A24',
    lang: 'pt-BR',
    categories: ['lifestyle', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Diário de cuidados', url: '/tutor/diario' },
      { name: 'Buscar serviços', url: '/tutor/buscar' },
      { name: 'Painel do prestador', url: '/prestador' },
    ],
  }
}
