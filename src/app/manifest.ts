import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DriftaSkola.lv — Biedrība «Iespēju Sabiedrība»',
    short_name: 'DriftaSkola',
    description: 'Iekļaujoša drifta skola Liepājā.',
    start_url: '/',
    display: 'standalone',
    background_color: '#050508',
    theme_color: '#ff6b00',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
