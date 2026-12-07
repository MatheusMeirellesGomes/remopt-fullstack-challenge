import { Box, Container, Typography } from '@mui/material';

export function Footer() {
  return (
    <Box component="footer" sx={{ mt: 10, py: 4, borderTop: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="lg" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          🍃 Quitanda · projeto do teste técnico REMOPT 2027
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Next.js · MUI · Redux Toolkit · Express · PostgreSQL
        </Typography>
      </Container>
    </Box>
  );
}
