'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface TransferItem {
  id: string;
  label: string;
}

export interface SearchableTransferPanelProps {
  items: TransferItem[];
  /** Ids on the assigned side. Everything else is available. */
  assigned: string[];
  onChange: (assigned: string[]) => void;
  labels?: [string, string];
}

function Side({
  title,
  items,
  checked,
  onToggle,
  onToggleAll,
}: {
  title: string;
  items: TransferItem[];
  checked: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[], on: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const visible = items.filter((i) =>
    i.label.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = items.filter((i) => checked.has(i.id)).length;
  const hidden = items.filter(
    (i) => checked.has(i.id) && !visible.includes(i)
  ).length;
  const visibleChecked = visible.filter((i) => checked.has(i.id)).length;
  return (
    <Paper
      variant='outlined'
      sx={{ flex: '1 1 220px', minWidth: 0 }}
      role='group'
      aria-label={title}
    >
      <Box
        sx={{
          p: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'grid',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Checkbox
            size='small'
            checked={visible.length > 0 && visibleChecked === visible.length}
            indeterminate={
              visibleChecked > 0 && visibleChecked < visible.length
            }
            disabled={visible.length === 0}
            onChange={(e) =>
              onToggleAll(
                visible.map((i) => i.id),
                e.target.checked
              )
            }
            slotProps={{
              input: { 'aria-label': `Select all shown in ${title}` },
            }}
          />
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography
            variant='caption'
            color='text.secondary'
            sx={{ ml: 'auto' }}
          >
            {selected}/{items.length} selected
            {hidden ? ` (${hidden} hidden)` : ''}
          </Typography>
        </Box>
        <TextField
          size='small'
          label={`Search ${title.toLowerCase()}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Box>
      <List dense sx={{ height: 200, overflow: 'auto' }}>
        {visible.map((item) => (
          <ListItemButton
            key={item.id}
            onClick={() => onToggle(item.id)}
            role='checkbox'
            aria-checked={checked.has(item.id)}
          >
            <ListItemIcon sx={{ minWidth: 34 }}>
              <Checkbox
                size='small'
                edge='start'
                tabIndex={-1}
                checked={checked.has(item.id)}
                disableRipple
                slotProps={{ input: { 'aria-hidden': true } }}
              />
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
        {visible.length === 0 ? (
          <Typography variant='body2' color='text.secondary' sx={{ p: 2 }}>
            {items.length ? 'Nothing matches.' : 'Empty.'}
          </Typography>
        ) : null}
      </List>
    </Paper>
  );
}

/**
 * Move items between two searchable lists. Selections survive searching: an
 * item checked and then filtered out is still counted and still moves.
 */
export function SearchableTransferPanel({
  items,
  assigned,
  onChange,
  labels = ['Available', 'Assigned'],
}: SearchableTransferPanelProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const left = items.filter((i) => !assigned.includes(i.id));
  const right = items.filter((i) => assigned.includes(i.id));
  const toggle = (id: string) =>
    setChecked((c) => {
      const next = new Set(c);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = (ids: string[], on: boolean) =>
    setChecked((c) => {
      const next = new Set(c);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  const leftChecked = left.filter((i) => checked.has(i.id)).map((i) => i.id);
  const rightChecked = right.filter((i) => checked.has(i.id)).map((i) => i.id);
  const move = (ids: string[], toAssigned: boolean) => {
    onChange(
      toAssigned
        ? [...assigned, ...ids]
        : assigned.filter((id) => !ids.includes(id))
    );
    setChecked((c) => new Set([...c].filter((id) => !ids.includes(id))));
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'center',
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
      }}
    >
      <Side
        title={labels[0]}
        items={left}
        checked={checked}
        onToggle={toggle}
        onToggleAll={toggleAll}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'row', sm: 'column' },
          gap: 1,
          mx: 'auto',
        }}
      >
        <Button
          variant='outlined'
          disabled={!leftChecked.length}
          onClick={() => move(leftChecked, true)}
        >
          Assign {leftChecked.length || ''} →
        </Button>
        <Button
          variant='outlined'
          disabled={!rightChecked.length}
          onClick={() => move(rightChecked, false)}
        >
          ← Remove {rightChecked.length || ''}
        </Button>
      </Box>
      <Side
        title={labels[1]}
        items={right}
        checked={checked}
        onToggle={toggle}
        onToggleAll={toggleAll}
      />
    </Box>
  );
}
