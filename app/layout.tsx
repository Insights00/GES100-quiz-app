import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PassGES – Post-UTME Prep for UniPort',
  description: 'Ace your University of Port Harcourt Post-UTME with PassGES. CBT practice, textbook summaries, and expert study materials.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@800&display=swap"
          rel="stylesheet"
        />
        {/* Made Tommy via web font - self-host in production */}
        <style>{`
          @font-face {
            font-family: 'Made Tommy';
            src: url('https://db.onlinewebfonts.com/t/4e0e98b2982b7cb2f9b25d3a6a74d0a7.woff2') format('woff2');
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }
          @font-face {
            font-family: 'Made Tommy';
            src: url('https://db.onlinewebfonts.com/t/4e0e98b2982b7cb2f9b25d3a6a74d0a7.woff2') format('woff2');
            font-weight: 600;
            font-style: normal;
            font-display: swap;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
