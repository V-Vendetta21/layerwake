'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface ContactPreferences {
  channels: { email: boolean; sms: boolean; push: boolean };
  topics: string[];
  quiet: { enabled: boolean; from: string; to: string };
}

export interface ContactPreferencesFormProps {
  value: ContactPreferences;
  onSave: (value: ContactPreferences) => void;
  topics: { id: string; label: string }[];
}

export function describePreferences(
  p: ContactPreferences,
  topics: { id: string; label: string }[]
) {
  const channels = Object.entries(p.channels)
    .filter(([, on]) => on)
    .map(([c]) => (c === 'sms' ? 'SMS' : c[0].toUpperCase() + c.slice(1)));
  if (!channels.length) return 'No messages: every channel is off.';
  const t = topics
    .filter((x) => p.topics.includes(x.id))
    .map((x) => x.label.toLowerCase());
  return `${channels.join(', ')} for ${t.length ? t.join(', ') : 'nothing'}${p.quiet.enabled ? `, quiet ${p.quiet.from}–${p.quiet.to}` : ''}.`;
}

/**
 * Choose channels, then what to hear about and when. Topics depend on at
 * least one channel being on; quiet hours need a valid range.
 */
export function ContactPreferencesForm({
  value,
  onSave,
  topics,
}: ContactPreferencesFormProps) {
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState(false);
  const anyChannel = Object.values(draft.channels).some(Boolean);
  const quietError =
    draft.quiet.enabled && draft.quiet.from === draft.quiet.to
      ? 'Start and end must differ.'
      : null;
  const set = (next: ContactPreferences) => {
    setDraft(next);
    setSaved(false);
  };

  return (
    <Box
      component='form'
      onSubmit={(e) => {
        e.preventDefault();
        if (quietError) return;
        onSave(draft);
        setSaved(true);
      }}
      sx={{ display: 'grid', gap: 2 }}
    >
      <Box component='fieldset' sx={{ border: 0, p: 0, m: 0 }}>
        <Typography component='legend' sx={{ fontWeight: 700 }}>
          Channels
        </Typography>
        <FormGroup row>
          {(['email', 'sms', 'push'] as const).map((c) => (
            <FormControlLabel
              key={c}
              label={c === 'sms' ? 'SMS' : c[0].toUpperCase() + c.slice(1)}
              control={
                <Checkbox
                  checked={draft.channels[c]}
                  onChange={(e) =>
                    set({
                      ...draft,
                      channels: { ...draft.channels, [c]: e.target.checked },
                    })
                  }
                />
              }
            />
          ))}
        </FormGroup>
      </Box>
      <Box
        component='fieldset'
        disabled={!anyChannel}
        sx={{ border: 0, p: 0, m: 0 }}
      >
        <Typography component='legend' sx={{ fontWeight: 700 }}>
          Topics
        </Typography>
        <FormGroup>
          {topics.map((t) => (
            <FormControlLabel
              key={t.id}
              label={t.label}
              disabled={!anyChannel}
              control={
                <Checkbox
                  checked={draft.topics.includes(t.id)}
                  onChange={(e) =>
                    set({
                      ...draft,
                      topics: e.target.checked
                        ? [...draft.topics, t.id]
                        : draft.topics.filter((x) => x !== t.id),
                    })
                  }
                />
              }
            />
          ))}
        </FormGroup>
        {!anyChannel ? (
          <FormHelperText>Turn on a channel to choose topics.</FormHelperText>
        ) : null}
      </Box>
      <Box>
        <FormControlLabel
          label='Quiet hours'
          disabled={!anyChannel}
          control={
            <Switch
              checked={draft.quiet.enabled}
              onChange={(e) =>
                set({
                  ...draft,
                  quiet: { ...draft.quiet, enabled: e.target.checked },
                })
              }
            />
          }
        />
        {draft.quiet.enabled && anyChannel ? (
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <TextField
              size='small'
              type='time'
              label='From'
              value={draft.quiet.from}
              onChange={(e) =>
                set({
                  ...draft,
                  quiet: { ...draft.quiet, from: e.target.value },
                })
              }
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              size='small'
              type='time'
              label='To'
              value={draft.quiet.to}
              onChange={(e) =>
                set({ ...draft, quiet: { ...draft.quiet, to: e.target.value } })
              }
              error={!!quietError}
              helperText={quietError ?? ' '}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
        ) : null}
      </Box>
      {!anyChannel ? (
        <Alert severity='warning'>
          With every channel off you won’t hear about safety notices either.
        </Alert>
      ) : null}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Button type='submit' variant='contained' disabled={!!quietError}>
          Save preferences
        </Button>
        <Typography role='status' variant='body2' color='text.secondary'>
          {saved ? `Saved. ${describePreferences(draft, topics)}` : ''}
        </Typography>
      </Box>
    </Box>
  );
}
