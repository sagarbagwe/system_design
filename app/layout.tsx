import type { Metadata } from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import '@xyflow/react/dist/style.css'
import './globals.css'
export const metadata: Metadata = {
  title: 'DesignLab · System Design Interview Prep',
  description: 'Study distributed systems, draw architectures, and rehearse system design interviews.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
