'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Handoff {
  to: string;
  done: string[];
  question: string;
  next: string;
}

/** Plain-text handoff note, ready to paste anywhere. */
export function handoffText(task: string, steps: string[], h: Handoff) {
  const left = steps.filter((s) => !h.done.includes(s));
  return [
    `Handoff: ${task}`,
    `To: ${h.to || '—'}`,
    `Done: ${h.done.length ? h.done.join('; ') : 'nothing yet'}`,
    `Still to do: ${left.length ? left.join('; ') : 'nothing'}`,
    `Open question: ${h.question.trim() || 'none'}`,
    `Next step: ${h.next.trim() || '—'}`,
  ].join('\n');
}

/**
 * Hand a task to someone else without losing context: what is done, what
 * is left, the open question and the very next step. The note is shown as
 * it will be sent, and can be copied. A Layerwake original.
 */
export function TaskHandoffSummary({
  task,
  steps,
  people,
  onHandOver,
}: {
  task: string;
  steps: string[];
  people: string[];
  onHandOver: (h: Handoff, text: string) => void;
}) {
  const [h, setH] = useState<Handoff>({
    to: '',
    done: [steps[0]],
    question: '',
    next: '',
  });
  const [copied, setCopied] = useState('');
  const text = handoffText(task, steps, h);
  const missing = [
    !h.to && 'who it goes to',
    !h.next.trim() && 'the next step',
  ].filter(Boolean) as string[];

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        select
        size='small'
        label='Hand to'
        value={h.to}
        onChange={(e) => setH({ ...h, to: e.target.value })}
        sx={{ maxWidth: 220 }}
      >
        {people.map((p) => (
          <MenuItem key={p} value={p}>
            {p}
          </MenuItem>
        ))}
      </TextField>
      <FormGroup aria-label='Done so far'>
        {steps.map((s) => (
          <FormControlLabel
            key={s}
            label={s}
            control={
              <Checkbox
                size='small'
                checked={h.done.includes(s)}
                onChange={(e) =>
                  setH({
                    ...h,
                    done: e.target.checked
                      ? steps.filter((x) => x === s || h.done.includes(x))
                      : h.done.filter((x) => x !== s),
                  })
                }
              />
            }
          />
        ))}
      </FormGroup>
      <TextField
        size='small'
        label='Open question (optional)'
        value={h.question}
        onChange={(e) => setH({ ...h, question: e.target.value })}
      />
      <TextField
        size='small'
        label='Next step'
        required
        value={h.next}
        onChange={(e) => setH({ ...h, next: e.target.value })}
      />
      <Box
        component='pre'
        aria-label='Handoff note'
        sx={{
          m: 0,
          p: 1.5,
          fontSize: 12,
          bgcolor: 'action.hover',
          borderRadius: 1,
          whiteSpace: 'pre-wrap',
        }}
      >
        {text}
      </Box>
      <Box
        sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <Button
          size='small'
          variant='outlined'
          onClick={() =>
            navigator.clipboard?.writeText(text).then(
              () => setCopied('Note copied.'),
              () => setCopied('Copy failed; select the note and copy it.')
            )
          }
        >
          Copy note
        </Button>
        <Button
          size='small'
          variant='contained'
          disabled={!!missing.length}
          onClick={() => onHandOver(h, text)}
        >
          Hand over
        </Button>
        <Typography variant='body2' color='text.secondary' aria-live='polite'>
          {missing.length
            ? `Add ${missing.join(' and ')} to hand over.`
            : copied}
        </Typography>
      </Box>
    </Box>
  );
}
