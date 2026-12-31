import type { Metadata, Viewport } from 'next';
import { Fraunces, Nunito } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/store/AppContext';
import { AppShell } from '@/components/AppShell';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cooking Idol — Cozy Storybook Cookbook with Misanga',
  description:
    'A warm, playful personal cookbook featuring Chef Misanga, hand-drawn storybook illustrations, focus Cook Mode, contextual multi-timers, fraction scaling, and aisle-grouped groceries.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Cooking Idol',
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF5F0' },
    { media: '(prefers-color-scheme: dark)', color: '#1C1615' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${nunito.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[var(--misanga-sky)] selection:text-[var(--misanga-blue)]">
        <AppProvider>
          <ServiceWorkerRegistrar />
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
