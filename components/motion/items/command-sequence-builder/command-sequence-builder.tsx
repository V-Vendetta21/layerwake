'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';

export interface Command {
  id: string;
  label: string;
  /** Commands that must run earlier in the sequence. */
  after?: string[];
}

/** Ordering problems in a sequence of command ids. */
export function sequenceProblems(sequence: string[], commands: Command[]) {
  const byId = new Map(commands.map((c) => [c.id, c]));
  return sequence.flatMap((id, i) =>
    (byId.get(id)?.after ?? [])
      .filter((need) => !sequence.slice(0, i).includes(need))
      .map(
        (need) =>
          `“${byId.get(id)?.label}” needs “${byId.get(need)?.label}” first.`
      )
  );
}

/**
 * Chain commands into a sequence, reorder them with buttons (no drag
 * needed), and see dependency problems before running. Run goes step by
 * step (simulated) and reports progress. A Layerwake original.
 */
export function CommandSequenceBuilder({
  commands,
  initial,
}: {
  commands: Command[];
  initial: string[];
}) {
  const [sequence, setSequence] = useState(initial);
  const [pick, setPick] = useState(commands[0].id);
  const [ran, setRan] = useState(-1);
  const [running, setRunning] = useState(false);
  const timer = useRef<number>(0);
  const label = (id: string) => commands.find((c) => c.id === id)?.label ?? id;
  const problems = sequenceProblems(sequence, commands);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const move = (i: number, by: number) => {
    const next = [...sequence];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setSequence(next);
    setRan(-1);
  };
  const run = () => {
    setRunning(true);
    setRan(-1);
    let step = -1;
    timer.current = window.setInterval(() => {
      step++;
      setRan(step);
      if (step >= sequence.length - 1) {
        window.clearInterval(timer.current);
        setRunning(false);
      }
    }, 300);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField
          select
          size='small'
          label='Command'
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          {commands.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant='outlined'
          size='small'
          disabled={running}
          onClick={() => {
            setSequence([...sequence, pick]);
            setRan(-1);
          }}
        >
          Add step
        </Button>
      </Box>
      <List
        dense
        aria-label='Sequence'
        sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
      >
        {sequence.map((id, i) => (
          <ListItem
            key={`${id}-${i}`}
            divider={i < sequence.length - 1}
            secondaryAction={
              <Box sx={{ display: 'flex' }}>
                <IconButton
                  size='small'
                  aria-label={`Move ${label(id)} up`}
                  disabled={!i || running}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUpward fontSize='small' />
                </IconButton>
                <IconButton
                  size='small'
                  aria-label={`Move ${label(id)} down`}
                  disabled={i === sequence.length - 1 || running}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDownward fontSize='small' />
                </IconButton>
                <IconButton
                  size='small'
                  aria-label={`Remove ${label(id)}`}
                  disabled={running}
                  onClick={() => {
                    setSequence(sequence.filter((_, j) => j !== i));
                    setRan(-1);
                  }}
                >
                  <DeleteOutlined fontSize='small' />
                </IconButton>
              </Box>
            }
          >
            <ListItemText
              primary={`${i + 1}. ${label(id)}`}
              secondary={
                i <= ran
                  ? 'Done'
                  : running && i === ran + 1
                    ? 'Running…'
                    : undefined
              }
            />
          </ListItem>
        ))}
      </List>
      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Button
          variant='contained'
          size='small'
          disabled={running || !!problems.length || !sequence.length}
          onClick={run}
        >
          Run sequence
        </Button>
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {problems.length
            ? problems.join(' ')
            : running
              ? `Running step ${ran + 2} of ${sequence.length}…`
              : ran === sequence.length - 1 && sequence.length
                ? `All ${sequence.length} steps ran (simulated).`
                : `${sequence.length} step${sequence.length === 1 ? '' : 's'}, ready to run.`}
        </Typography>
      </Box>
    </Box>
  );
}
