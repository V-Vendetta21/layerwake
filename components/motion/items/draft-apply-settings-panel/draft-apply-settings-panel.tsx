'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface SyncSettings {
  autoSync: boolean;
  /** Minutes between syncs. Only meaningful with autoSync on. */
  interval: number;
  wifiOnly: boolean;
  conflicts: 'ask' | 'keep-mine' | 'keep-theirs';
}

const LABELS: Record<keyof SyncSettings, string> = {
  autoSync: 'Sync automatically',
  interval: 'Interval',
  wifiOnly: 'Only on Wi-Fi',
  conflicts: 'On conflicts',
};
const CONFLICTS = {
  ask: 'Ask me',
  'keep-mine': 'Keep my version',
  'keep-theirs': 'Keep the newer version',
};
const show = (k: keyof SyncSettings, v: SyncSettings[keyof SyncSettings]) =>
  k === 'interval'
    ? `${v} min`
    : k === 'conflicts'
      ? CONFLICTS[v as SyncSettings['conflicts']]
      : v
        ? 'On'
        : 'Off';

/**
 * Settings edited as a draft and applied together. Changed fields are
 * marked; dependent fields are disabled when they don't apply; Revert
 * restores the applied values. The applied summary is always visible.
 */
export function DraftApplySettingsPanel({
  applied,
  onApply,
}: {
  applied: SyncSettings;
  onApply: (settings: SyncSettings) => void;
}) {
  const [draft, setDraft] = useState(applied);
  const changed = (Object.keys(draft) as (keyof SyncSettings)[]).filter(
    (k) => draft[k] !== applied[k]
  );
  const mark = (k: keyof SyncSettings) =>
    changed.includes(k) ? (
      <Chip size='small' label='Changed' variant='outlined' sx={{ ml: 1 }} />
    ) : null;

  return (
    <Paper variant='outlined' sx={{ p: 2, display: 'grid', gap: 1.5 }}>
      <Box>
        <FormControlLabel
          control={
            <Switch
              checked={draft.autoSync}
              onChange={(e) =>
                setDraft({ ...draft, autoSync: e.target.checked })
              }
            />
          }
          label={
            <>
              {LABELS.autoSync}
              {mark('autoSync')}
            </>
          }
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <TextField
          select
          size='small'
          label={LABELS.interval}
          value={draft.interval}
          disabled={!draft.autoSync}
          helperText={
            draft.autoSync
              ? ' '
              : 'Turn on automatic sync to choose an interval.'
          }
          onChange={(e) =>
            setDraft({ ...draft, interval: Number(e.target.value) })
          }
          sx={{ width: 200 }}
        >
          {[5, 15, 60].map((m) => (
            <MenuItem key={m} value={m}>
              Every {m} minutes
            </MenuItem>
          ))}
        </TextField>
        {mark('interval')}
      </Box>
      <Box>
        <FormControlLabel
          disabled={!draft.autoSync}
          control={
            <Switch
              checked={draft.wifiOnly}
              onChange={(e) =>
                setDraft({ ...draft, wifiOnly: e.target.checked })
              }
            />
          }
          label={
            <>
              {LABELS.wifiOnly}
              {mark('wifiOnly')}
            </>
          }
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <TextField
          select
          size='small'
          label={LABELS.conflicts}
          value={draft.conflicts}
          onChange={(e) =>
            setDraft({
              ...draft,
              conflicts: e.target.value as SyncSettings['conflicts'],
            })
          }
          sx={{ width: 240 }}
        >
          {Object.entries(CONFLICTS).map(([id, label]) => (
            <MenuItem key={id} value={id}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        {mark('conflicts')}
      </Box>
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}
      >
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{ mr: 'auto' }}
          role='status'
        >
          {changed.length
            ? `${changed.length} unapplied change${changed.length === 1 ? '' : 's'}`
            : 'No unapplied changes'}
        </Typography>
        <Button onClick={() => setDraft(applied)} disabled={!changed.length}>
          Revert
        </Button>
        <Button
          variant='contained'
          onClick={() => onApply(draft)}
          disabled={!changed.length}
        >
          Apply
        </Button>
      </Box>
      <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
        <Typography variant='overline' color='text.secondary'>
          Applied now
        </Typography>
        <Box
          component='dl'
          sx={{
            m: 0,
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            columnGap: 2,
            rowGap: 0.25,
            fontSize: 13,
          }}
        >
          {(Object.keys(applied) as (keyof SyncSettings)[]).map((k) => (
            <Box key={k} sx={{ display: 'contents' }}>
              <Box component='dt' sx={{ color: 'text.secondary' }}>
                {LABELS[k]}
              </Box>
              <Box component='dd' sx={{ m: 0, fontWeight: 600 }}>
                {show(k, applied[k])}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
}
