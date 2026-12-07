import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { Box, Container } from '@mui/material';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Notifier } from '@/components/Notifier';
import { Providers } from '@/components/Providers';

// Fontes baixadas no build e servidas pelo próprio Next (sem depender do Google em produção)
const display = Fraunces({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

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
