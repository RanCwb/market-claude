import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AchouAqui - Marketplace',
  description: 'O melhor marketplace multi-loja do Brasil. Encontre produtos de diversas lojas em um só lugar.',
  keywords: 'marketplace, compras online, loja virtual, produtos',
  openGraph: {
    title: 'AchouAqui - Marketplace',
    description: 'O melhor marketplace multi-loja do Brasil',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#111827', color: '#fff' },
              success: { iconTheme: { primary: '#2563EB', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
