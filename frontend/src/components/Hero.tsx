import ShoppingBasketOutlined from '@mui/icons-material/ShoppingBasketOutlined';
import { Box, Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { brand } from '@/theme/theme';

/** Faixa de boas-vindas no topo do catálogo. */
export function Hero() {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: { xs: 3, md: 6 },
        px: { xs: 2.5, md: 6 },
        py: { xs: 2, md: 6 },
        mb: { xs: 2.5, md: 4 },
        color: '#fff',
        background: `radial-gradient(circle at 85% 20%, rgba(229,138,46,.35) 0, transparent 40%),
                     linear-gradient(135deg, ${brand.forest} 0%, ${brand.forestDark} 100%)`,
      }}
    >
      <Stack spacing={{ xs: 0.75, md: 1.5 }} sx={{ position: 'relative', maxWidth: 560 }}>
        <Typography variant="overline" sx={{ display: { xs: 'none', sm: 'block' }, color: brand.saffron, fontWeight: 800, letterSpacing: '.14em' }}>
          Feira fresca todo dia
        </Typography>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 25, md: 44 }, lineHeight: 1.1 }}>
          Seu mercado de bairro
        </Typography>
        <Typography sx={{ opacity: 0.85, fontSize: { xs: 14, md: 17 } }}>
          Encontre produtos para cada refeição.
        </Typography>
        <Button
          component={Link}
          href="/cestas"
          variant="contained"
          color="secondary"
          startIcon={<ShoppingBasketOutlined />}
          sx={{ alignSelf: 'flex-start', mt: 1 }}
        >
          Monte sua cesta
        </Button>
      </Stack>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', sm: 'block' },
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
