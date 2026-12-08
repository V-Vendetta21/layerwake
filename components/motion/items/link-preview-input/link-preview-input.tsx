'use client';

import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface LinkPreview {
  title: string;
  description: string;
  site: string;
}

export interface LinkPreviewInputProps {
  /** Resolves a preview, or null when the page offers none. */
  fetchPreview: (url: URL) => Promise<LinkPreview | null>;
  label?: string;
}

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; preview: LinkPreview; url: string }
  | { kind: 'unavailable'; url: string };

/** Accepts only http(s) addresses; a bare domain gets https:// added. */
export function parseLink(text: string): URL | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
    return ['http:', 'https:'].includes(url.protocol) &&
      url.hostname.includes('.')
      ? url
      : null;
  } catch {
    return null;
  }
}

/**
 * Paste a link and attach a preview. The address is checked first; a page
 * without a preview says so and leaves the link editable.
 */
export function LinkPreviewInput({
  fetchPreview,
  label = 'Link',
}: LinkPreviewInputProps) {
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const live = useRef(0);
  useEffect(() => () => void (live.current = -1), []);
  const url = parseLink(text);
  const invalid = touched && !url;

  const submit = async () => {
    setTouched(true);
    if (!url) return;
    const id = ++live.current;
    setState({ kind: 'loading' });
    const preview = await fetchPreview(url).catch(() => null);
    if (id !== live.current) return;
    setState(
      preview
        ? { kind: 'ready', preview, url: url.href }
        : { kind: 'unavailable', url: url.href }
    );
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        component='form'
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}
      >
        <TextField
          fullWidth
          label={label}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (state.kind !== 'loading') setState({ kind: 'idle' });
          }}
          onBlur={() => text && setTouched(true)}
          error={invalid}
          helperText={
            invalid ? 'Enter a web address, such as harbor.example/tides.' : ' '
          }
          placeholder='https://'
          slotProps={{ htmlInput: { inputMode: 'url' } }}
        />
        <Button
          type='submit'
          variant='contained'
          sx={{ mt: 1 }}
          disabled={state.kind === 'loading'}
        >
          Preview
        </Button>
      </Box>
      <Box role='status' aria-live='polite'>
        {state.kind === 'loading' ? (
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'center',
              color: 'text.secondary',
            }}
          >
            <CircularProgress size={16} /> Fetching preview…
          </Box>
        ) : null}
        {state.kind === 'ready' ? (
          <Card variant='outlined'>
            <CardContent>
              <Typography variant='caption' color='text.secondary'>
                {state.preview.site}
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>
                {state.preview.title}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {state.preview.description}
              </Typography>
            </CardContent>
          </Card>
        ) : null}
        {state.kind === 'unavailable' ? (
          <Alert severity='warning'>
            No preview is available for {new URL(state.url).hostname}. Check the
            address, or keep the link without a preview.
          </Alert>
        ) : null}
      </Box>
    </Box>
  );
}
