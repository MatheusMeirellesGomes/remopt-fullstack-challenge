import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  emoji: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ emoji, title, description, action }: EmptyStateProps) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: { xs: 6, md: 10 },
        px: 3,
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 5,
        bgcolor: 'rgba(255,255,255,.6)',
      }}
    >
      <Box aria-hidden sx={{ fontSize: 56, mb: 1 }}>
        {emoji}
      </Box>
      <Typography variant="h5" component="p" gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', mb: action ? 3 : 0 }}>
          {description}
        </Typography>
      )}
      {action}
    </Box>
  );
}
