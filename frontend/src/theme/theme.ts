'use client';

import { createTheme } from '@mui/material/styles';

/**
 * Identidade visual da "Quitanda": verde-floresta (confiança, alimentos frescos),
 * laranja-açafrão como cor de destaque e fundo creme, como papel de feira.
 */
export const brand = {
  forest: '#1F4D3A',
  forestDark: '#143528',
  leaf: '#3F8A5F',
  saffron: '#E58A2E',
  cream: '#FAF6EF',
  sand: '#F1EADD',
  ink: '#1D2521',
};

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: brand.forest, dark: brand.forestDark, light: brand.leaf, contrastText: '#fff' },
    secondary: { main: brand.saffron, contrastText: '#1D2521' },
    background: { default: brand.cream, paper: '#FFFFFF' },
    text: { primary: brand.ink, secondary: '#5B6660' },
    success: { main: '#2E7D4F' },
    warning: { main: '#B76E00' },
    error: { main: '#C23B32' },
    divider: 'rgba(31, 77, 58, 0.12)',
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'var(--font-body), system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, letterSpacing: '-0.02em' },
    h2: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, letterSpacing: '-0.02em' },
    h3: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, letterSpacing: '-0.01em' },
    h4: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 18 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: '1px solid rgba(31, 77, 58, 0.10)', borderRadius: 20 },
      },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 20 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiAppBar: { defaultProps: { elevation: 0, color: 'inherit' } },
  },
});
