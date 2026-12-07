import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Act Foundations — Operations & CMS Console',
  description: 'Internal humanitarian operations, FCRA compliance, ritual proof fulfillment, and CMS console.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#14532D" />
      </head>
      <body suppressHydrationWarning className="antialiased">
        {children}
      </body>
    </html>
  );
}
