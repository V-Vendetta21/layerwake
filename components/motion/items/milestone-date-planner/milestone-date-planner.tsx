'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import type { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export interface Milestone {
  id: string;
  name: string;
  date: Dayjs | null;
}

/** For each milestone: an ordering problem, or the gap after the previous one. */
export function milestoneNotes(items: Milestone[]) {
  return items.map((m, i) => {
    const prev = items[i - 1];
    if (!m.date || !m.date.isValid())
      return { error: 'Choose a date.', gap: null };
    if (!prev?.date || !prev.date.isValid()) return { error: null, gap: null };
    const gap = m.date.diff(prev.date, 'day');
    return gap < 0
      ? { error: `Falls before “${prev.name}”.`, gap }
      : { error: null, gap };
  });
}

/**
 * Plan a sequence of milestones, each with its own date picker. The gap
 * from the previous milestone is shown, a date out of order is flagged on
 * that row, and the whole span is summarised.
 */
export function MilestoneDatePlanner({
  value,
  onChange,
}: {
  value: Milestone[];
  onChange: (items: Milestone[]) => void;
}) {
  const notes = milestoneNotes(value);
  const set = (id: string, patch: Partial<Milestone>) =>
    onChange(value.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const problems = notes.filter((n) => n.error).length;
  const first = value[0]?.date;
  const last = value[value.length - 1]?.date;
  const span =
    first?.isValid() && last?.isValid() ? last.diff(first, 'day') : null;

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <List disablePadding aria-label='Milestones'>
        {value.map((m, i) => (
          <ListItem
            key={m.id}
            disableGutters
            divider
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) auto',
              gap: 1,
              alignItems: 'start',
            }}
          >
            <TextField
              size='small'
              label={`Milestone ${i + 1}`}
              value={m.name}
              onChange={(e) => set(m.id, { name: e.target.value })}
            />
            <DatePicker
              label={`${m.name || `Milestone ${i + 1}`} date`}
              value={m.date}
              onChange={(date) => set(m.id, { date })}
              slotProps={{
                textField: {
                  size: 'small',
                  error: !!notes[i].error,
                  helperText:
                    notes[i].error ??
                    (notes[i].gap !== null
                      ? `${notes[i].gap} days after the previous`
                      : 'Start'),
                },
              }}
            />
            <IconButton
              aria-label={`Remove ${m.name || `milestone ${i + 1}`}`}
              onClick={() => onChange(value.filter((x) => x.id !== m.id))}
              disabled={value.length === 1}
            >
              <DeleteOutlined fontSize='small' />
            </IconButton>
          </ListItem>
        ))}
      </List>
      <Box
        sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <Button
          size='small'
          variant='outlined'
          onClick={() =>
            onChange([
              ...value,
              {
                id: `m${Date.now()}`,
                name: '',
                date: last?.isValid() ? last.add(7, 'day') : null,
              },
            ])
          }
        >
          Add milestone
        </Button>
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {problems
            ? `${problems} milestone${problems === 1 ? ' needs' : 's need'} a new date.`
            : `${value.length} milestones over ${span ?? 0} days, ending ${last?.format('D MMM YYYY') ?? '—'}.`}
        </Typography>
      </Box>
    </Box>
  );
}
