import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/store/AppContext';
import { AppShell } from '@/components/AppShell';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cooking Idol — Cozy Kitchen Companion with Misanga',
  description:
    'A cozy, personal cooking companion with interactive Chef Misanga, dainty kitchen controls, smart multi-timers, fraction scaling, unit conversion, and aisle-grouped groceries.',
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
    { media: '(prefers-color-scheme: light)', color: '#FFF7FA' },
    { media: '(prefers-color-scheme: dark)', color: '#1B1317' },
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
      className={`${fredoka.variable} ${nunito.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[var(--bg-subtle)] selection:text-[var(--brand-pink)]">
        <AppProvider>
          <ServiceWorkerRegistrar />
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
