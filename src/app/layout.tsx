import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/store/AppContext';
import { AppShell } from '@/components/AppShell';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cooking Idol — Kitchen Companion with Misanga',
  description:
    'A calm, mobile-first cooking companion designed for messy hands and real stoves. Focus Cook Mode, smart multi-timers, fraction scaling, unit conversion, and aisle-grouped groceries.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Cooking Idol',
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/misanga/misanga-cheer.png',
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
    <html lang="en" className={plusJakarta.variable} suppressHydrationWarning>
      <body className="antialiased selection:bg-[var(--bg-subtle)] selection:text-[var(--brand-pink)]">
        <AppProvider>
          <ServiceWorkerRegistrar />
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
