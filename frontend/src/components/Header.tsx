'use client';

import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import { AppBar, Badge, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectCartCount } from '@/store/cartSlice';
import { brand } from '@/theme/theme';

const links = [
  { href: '/', label: 'Produtos', icon: <StorefrontOutlined fontSize="small" /> },
  { href: '/pedidos', label: 'Minhas compras', icon: <ReceiptLongOutlined fontSize="small" /> },
  { href: '/admin', label: 'Admin', icon: <AdminPanelSettingsOutlined fontSize="small" /> },
];

export function Header() {
  const pathname = usePathname();
  const cartCount = useAppSelector(selectCartCount);

  return (
    <AppBar
      position="sticky"
      sx={{
        bgcolor: 'rgba(250, 246, 239, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1, minHeight: { xs: 64, md: 72 } }}>
          <Box
            component={Link}
            href="/"
            aria-label="Quitanda, página inicial"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', color: 'inherit', mr: 'auto' }}
          >
            <Box
              aria-hidden
              sx={{
                width: 38,
                height: 38,
                borderRadius: '12px',
                bgcolor: brand.forest,
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: 20,
              }}
            >
              🍃
            </Box>
            <Box>
              <Typography sx={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 22, lineHeight: 1 }}>
                Quitanda
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' }, lineHeight: 1.2 }}>
                mercado de bairro, online
              </Typography>
            </Box>
          </Box>

          <Box component="nav" aria-label="Navegação principal" sx={{ display: 'flex', gap: 0.5 }}>
            {links.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Box key={link.href}>
                  <Button
                    component={Link}
                    href={link.href}
                    startIcon={link.icon}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      display: { xs: 'none', md: 'inline-flex' },
                      color: active ? 'primary.main' : 'text.secondary',
                      bgcolor: active ? 'rgba(31, 77, 58, 0.08)' : 'transparent',
                    }}
                  >
                    {link.label}
                  </Button>
                  <Tooltip title={link.label}>
                    <IconButton
                      component={Link}
                      href={link.href}
                      aria-label={link.label}
                      sx={{ display: { xs: 'inline-flex', md: 'none' }, color: active ? 'primary.main' : 'text.secondary' }}
                    >
                      {link.icon}
                    </IconButton>
                  </Tooltip>
                </Box>
              );
            })}
          </Box>

          <Button
            component={Link}
            href="/carrinho"
            variant="contained"
            aria-label={`Carrinho com ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}
            sx={{ ml: 1, minWidth: 0, px: { xs: 1.5, sm: 2.25 } }}
            startIcon={
              <Badge badgeContent={cartCount} color="secondary" max={99}>
                <ShoppingBagOutlined />
              </Badge>
            }
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>
              Carrinho
            </Box>
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
