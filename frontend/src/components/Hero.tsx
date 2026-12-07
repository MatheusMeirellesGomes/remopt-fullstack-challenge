import { Box, Stack, Typography } from '@mui/material';
import { brand } from '@/theme/theme';

/** Faixa de boas-vindas no topo do catálogo. */
export function Hero() {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 6,
        px: { xs: 3, md: 6 },
        py: { xs: 4, md: 6 },
        mb: 4,
        color: '#fff',
        background: `radial-gradient(circle at 85% 20%, rgba(229,138,46,.35) 0, transparent 40%),
                     linear-gradient(135deg, ${brand.forest} 0%, ${brand.forestDark} 100%)`,
      }}
    >
      <Stack spacing={1.5} sx={{ position: 'relative', maxWidth: 560 }}>
        <Typography variant="overline" sx={{ color: brand.saffron, fontWeight: 800, letterSpacing: '.14em' }}>
          Feira fresca todo dia
        </Typography>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 44 }, lineHeight: 1.1 }}>
          O mercado do bairro, agora na palma da mão.
        </Typography>
        <Typography sx={{ opacity: 0.85, fontSize: { xs: 15, md: 17 } }}>
          Escolha os produtos, monte seu carrinho e finalize em segundos. O estoque é atualizado na hora.
        </Typography>
      </Stack>
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          right: { xs: -30, md: 40 },
          bottom: { xs: -30, md: -10 },
          fontSize: { xs: 110, md: 170 },
          opacity: { xs: 0.18, md: 0.95 },
          transform: 'rotate(-8deg)',
          userSelect: 'none',
        }}
      >
        🧺
      </Box>
    </Box>
  );
}
