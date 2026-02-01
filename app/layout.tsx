import React from "react"
import type { Metadata } from 'next'
import { Press_Start_2P } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const pressStart = Press_Start_2P({ weight: '400', subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Shooting Game',
  description: 'Shooting game with retro arcade style',
  icons: {
    icon: [
      { url: '/logo.png', sizes: '32x32' },
      { url: '/logo.png', sizes: '192x192' },
    ],
    apple: [
      { url: '/logo.png', sizes: '180x180' },
    ],
  },
  openGraph: {
    images: [
      {
        url: '/og.webp',
        width: 1200,
        height: 630,
        alt: 'Shooting Game',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${pressStart.className} antialiased bg-black text-white`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
