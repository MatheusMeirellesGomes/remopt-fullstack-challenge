'use client';

import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import { Box, IconButton, InputBase } from '@mui/material';
import { useEffect, useState } from 'react';

interface QuantitySelectorProps {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label?: string;
}

/**
 * Seletor de quantidade com botões - e +. Nunca deixa passar de `max`
 * (o estoque disponível) nem ficar abaixo de `min`.
 */
export function QuantitySelector({ value, max, min = 1, onChange, disabled, label = 'Quantidade' }: QuantitySelectorProps) {
  // Texto digitado no campo (pode ficar vazio enquanto a pessoa digita)
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const next = Number.isNaN(parsed) ? value : Math.min(Math.max(parsed, min), max);
    setText(String(next));
    if (next !== value) onChange(next);
  };

  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 999,
        bgcolor: 'background.paper',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <IconButton
        size="small"
        aria-label="Diminuir quantidade"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
      >
        <Remove fontSize="small" />
      </IconButton>
      <InputBase
        value={text}
        onChange={(event) => setText(event.target.value.replace(/\D/g, ''))}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && commit((event.target as HTMLInputElement).value)}
        disabled={disabled}
        inputProps={{
          'aria-label': label,
          inputMode: 'numeric',
          style: { textAlign: 'center', width: 36, padding: 0, fontWeight: 700 },
        }}
      />
      <IconButton
        size="small"
        aria-label="Aumentar quantidade"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
      >
        <Add fontSize="small" />
      </IconButton>
    </Box>
  );
}
