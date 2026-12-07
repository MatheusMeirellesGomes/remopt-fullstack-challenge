import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Box, Container } from '@mui/material';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Notifier } from '@/components/Notifier';
import { Providers } from '@/components/Providers';

const display = localFont({
  src: './fonts/fraunces-latin.woff2',
  weight: '100 900',
  variable: '--font-display',
  display: 'swap',
});
const body = localFont({
  src: './fonts/plus-jakarta-sans-latin.woff2',
  weight: '200 800',
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Quitanda · mercado online',
  description: 'Mercado online do teste técnico REMOPT: catálogo, carrinho, compra e histórico.',
};

export const viewport: Viewport = {
  themeColor: '#1F4D3A',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <Container component="main" maxWidth="lg" sx={{ flex: 1, py: { xs: 3, md: 5 } }}>
              {children}
            </Container>
            <Footer />
          </Box>
          <Notifier />
        </Providers>
      </body>
    </html>
  );
}
