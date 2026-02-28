import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'MyCraft Server - Лучший Minecraft сервер',
  description: 'Играй на лучшем Minecraft сервере. Регистрируйся, покупай привилегии и наслаждайся игрой!',
  openGraph: {
    title: 'MyCraft Server',
    description: 'Лучший Minecraft сервер',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col bg-mc-darker">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
