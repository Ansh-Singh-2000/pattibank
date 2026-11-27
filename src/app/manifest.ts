import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PattiBank — Teen Patti Digital Banker',
    short_name: 'PattiBank',
    description:
      'Zero-install digital banker & rule referee for Teen Patti with INR virtual ledger.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#070B12',
    theme_color: '#070B12',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
