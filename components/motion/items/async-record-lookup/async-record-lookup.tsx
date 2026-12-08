'use client';

import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';

export interface LookupRecord {
  id: string;
  label: string;
  detail: string;
}

export interface AsyncRecordLookupProps {
  /** Resolves matching records. Reject to show the error state. */
  search: (query: string, signal: AbortSignal) => Promise<LookupRecord[]>;
  value: LookupRecord | null;
  onChange: (record: LookupRecord | null) => void;
  label?: string;
  /** Wait this long after typing stops before searching. */
  debounceMs?: number;
}

type Status = 'idle' | 'loading' | 'done' | 'error';

/**
 * A lookup field backed by an asynchronous search. Only the newest query's
 * results are shown: older requests are aborted and ignored if they finish
 * late. Failures offer a retry.
 */
export function AsyncRecordLookup({
  search,
  value,
  onChange,
  label = 'Find a vessel by name or call sign',
  debounceMs = 250,
}: AsyncRecordLookupProps) {
  const [input, setInput] = useState('');
  const [options, setOptions] = useState<LookupRecord[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const query = input.trim();
    if (!query) {
      setOptions([]);
      setStatus('idle');
      return;
    }
    const id = ++latest.current;
    const controller = new AbortController();
    setStatus('loading');
    const timer = window.setTimeout(() => {
      search(query, controller.signal).then(
        (found) => {
          if (id !== latest.current) return; // a newer query owns the list
          setOptions(found);
          setStatus('done');
        },
        () => {
          if (id !== latest.current || controller.signal.aborted) return;
          setOptions([]);
          setStatus('error');
        }
      );
    }, debounceMs);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [input, attempt, search, debounceMs]);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Autocomplete
        options={options}
        value={value}
        onChange={(_, next) => onChange(next)}
        inputValue={input}
        onInputChange={(_, next, reason) => {
          if (reason !== 'reset') setInput(next);
        }}
        // Keep what was typed when focus leaves, so a failed search can be
        // retried and the query is never silently lost.
        clearOnBlur={false}
        filterOptions={(list) => list}
        getOptionLabel={(r) => r.label}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        loading={status === 'loading'}
        loadingText='Searching…'
        noOptionsText={
          status === 'error'
            ? 'The search failed. Use Retry below.'
            : input.trim()
              ? `No vessels match “${input.trim()}”`
              : 'Type to search'
        }
        renderOption={(props, record) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              {record.label}&nbsp;
              <Box component='span' sx={{ color: 'text.secondary' }}>
                {record.detail}
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={label}
            slotProps={{
              ...params.slotProps,
              input: {
                ...params.slotProps.input,
                endAdornment: (
                  <>
                    {status === 'loading' ? (
                      <CircularProgress size={18} aria-label='Searching' />
                    ) : null}
                    {params.slotProps.input.endAdornment}
                  </>
                ),
              },
            }}
          />
        )}
      />
      {status === 'error' ? (
        <Alert
          severity='error'
          action={
            <Button
              color='inherit'
              size='small'
              onClick={() => setAttempt((n) => n + 1)}
            >
              Retry
            </Button>
          }
        >
          The search didn’t finish. Your text is kept; try again.
        </Alert>
      ) : null}
    </Box>
  );
}
