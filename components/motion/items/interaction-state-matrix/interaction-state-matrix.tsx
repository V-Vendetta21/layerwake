'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

export const VARIANTS = ['contained', 'outlined', 'text'] as const;
export const STATES = [
  'default',
  'hover',
  'focus',
  'pressed',
  'disabled',
  'busy',
] as const;
type Variant = (typeof VARIANTS)[number];
type State = (typeof STATES)[number];

const NOTES: Record<State, string> = {
  default: 'Reachable with Tab; announced as a button.',
  hover: 'Pointer only. Must not be the only sign that it is interactive.',
  focus: 'Shown for keyboard focus only (:focus-visible), with a 2 px ring.',
  pressed: 'Brief, while the pointer or key is down.',
  disabled: 'Skipped by Tab and not announced as actionable. Say why nearby.',
  busy: 'Stays focusable with aria-busy, and ignores repeat presses.',
};

function Sample({ variant, state }: { variant: Variant; state: State }) {
  const forced = {
    hover: {
      bgcolor: variant === 'contained' ? 'primary.dark' : 'action.hover',
    },
    focus: {
      outline: '2px solid',
      outlineColor: 'text.primary',
      outlineOffset: '2px',
    },
    pressed: {
      bgcolor: variant === 'contained' ? 'primary.dark' : 'action.selected',
      transform: 'translateY(1px)',
    },
  } as Record<string, object>;
  return (
    // A span, not a nested <button>: the cell itself is the control.
    <Button
      component='span'
      variant={variant}
      size='small'
      disabled={state === 'disabled'}
      tabIndex={-1}
      startIcon={
        state === 'busy' ? (
          <CircularProgress size={14} color='inherit' />
        ) : undefined
      }
      sx={{ pointerEvents: 'none', ...(forced[state] ?? {}) }}
    >
      {state === 'busy' ? 'Saving…' : 'Save'}
    </Button>
  );
}

/**
 * Every state of a component side by side, per variant, so a missing or
 * weak state stands out before users find it. Pick a cell to read what
 * that state must do for keyboard and screen reader users.
 * A Layerwake original.
 */
export function InteractionStateMatrix() {
  const [chosen, setChosen] = useState<[Variant, State]>([
    'contained',
    'focus',
  ]);
  return (
    <Box
      sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Box
          role='table'
          aria-label='Button states'
          sx={{
            display: 'grid',
            gridTemplateColumns: `90px repeat(${VARIANTS.length}, minmax(110px, 1fr))`,
            gap: 0.5,
            minWidth: 420,
          }}
        >
          <Box role='row' sx={{ display: 'contents' }}>
            <Box role='columnheader' />
            {VARIANTS.map((v) => (
              <Box
                key={v}
                role='columnheader'
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'capitalize',
                  px: 1,
                }}
              >
                {v}
              </Box>
            ))}
          </Box>
          {STATES.map((s) => (
            <Box key={s} role='row' sx={{ display: 'contents' }}>
              <Box
                role='rowheader'
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'capitalize',
                  alignSelf: 'center',
                }}
              >
                {s}
              </Box>
              {VARIANTS.map((v) => {
                const on = chosen[0] === v && chosen[1] === s;
                return (
                  <Box key={v} role='cell'>
                    <ButtonBase
                      aria-label={`${v}, ${s}`}
                      aria-pressed={on}
                      onClick={() => setChosen([v, s])}
                      sx={{
                        width: '100%',
                        p: 1,
                        borderRadius: 1,
                        border: 1,
                        borderColor: on ? 'text.primary' : 'divider',
                        justifyContent: 'center',
                      }}
                    >
                      <Box aria-hidden='true' sx={{ display: 'contents' }}>
                        <Sample variant={v} state={s} />
                      </Box>
                    </ButtonBase>
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
      <Typography role='status' variant='body2'>
        <strong style={{ textTransform: 'capitalize' }}>
          {chosen[0]}, {chosen[1]}:
        </strong>{' '}
        {NOTES[chosen[1]]}
      </Typography>
    </Box>
  );
}
