'use client';

import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';

export interface LinkRow {
  id: string;
  label: string;
  url: string;
}

export function rowErrors(row: LinkRow) {
  const e: { label?: string; url?: string } = {};
  if (!row.label.trim()) e.label = 'Enter a label.';
  if (!/^https?:\/\/[^\s/]+\.[^\s]+$/.test(row.url.trim()))
    e.url = 'Enter a full address starting with https://';
  return e;
}

let counter = 0;
export const newRow = (): LinkRow => ({
  id: `row-${Date.now().toString(36)}-${counter++}`,
  label: '',
  url: '',
});

export interface RepeatableFieldGroupProps {
  rows: LinkRow[];
  onChange: (rows: LinkRow[]) => void;
  max?: number;
}

/**
 * Rows of fields you can add and remove. Each row keeps a stable id, so
 * removing one never shifts another's input or errors. Adding moves focus to
 * the new row; removing moves it to the next sensible control.
 */
export function RepeatableFieldGroup({
  rows,
  onChange,
  max = 6,
}: RepeatableFieldGroupProps) {
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const addButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<string | 'add' | null>(null);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === 'add') addButton.current?.focus();
    else if (target) inputs.current.get(target)?.focus();
  });

  const update = (id: string, patch: Partial<LinkRow>) =>
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <Stack spacing={1}>
      {rows.map((row, index) => {
        const e = rowErrors(row);
        const touched = row.label !== '' || row.url !== '';
        return (
          <Box
            key={row.id}
            role='group'
            aria-label={`Link ${index + 1}`}
            sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}
          >
            <TextField
              size='small'
              label='Label'
              value={row.label}
              inputRef={(el: HTMLInputElement | null) => {
                if (el) inputs.current.set(row.id, el);
                else inputs.current.delete(row.id);
              }}
              onChange={(ev) => update(row.id, { label: ev.target.value })}
              error={touched && !!e.label}
              helperText={(touched && e.label) || ' '}
              sx={{ flex: '0 0 34%' }}
            />
            <TextField
              size='small'
              label='Address'
              value={row.url}
              onChange={(ev) => update(row.id, { url: ev.target.value })}
              error={touched && !!e.url}
              helperText={(touched && e.url) || ' '}
              sx={{ flex: 1 }}
            />
            <IconButton
              aria-label={`Remove link ${index + 1}${row.label ? ` (${row.label})` : ''}`}
              onClick={() => {
                const after = rows[index + 1] ?? rows[index - 1];
                focusNext.current = after ? after.id : 'add';
                onChange(rows.filter((r) => r.id !== row.id));
              }}
            >
              <Close fontSize='small' />
            </IconButton>
          </Box>
        );
      })}
      <Box>
        <Button
          ref={addButton}
          startIcon={<Add />}
          variant='outlined'
          size='small'
          disabled={rows.length >= max}
          onClick={() => {
            const row = newRow();
            focusNext.current = row.id;
            onChange([...rows, row]);
          }}
        >
          {rows.length >= max ? `Up to ${max} links` : 'Add link'}
        </Button>
      </Box>
    </Stack>
  );
}
