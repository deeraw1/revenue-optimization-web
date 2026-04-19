import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Revenue Optimization Model — Muhammed Adediran',
  description: 'Pricing strategy and discount impact analysis. Scenario modeling, price elasticity optimization, and sensitivity analysis for executive decision-making.',
  alternates: { canonical: 'https://revenue-optimization-model.vercel.app' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
