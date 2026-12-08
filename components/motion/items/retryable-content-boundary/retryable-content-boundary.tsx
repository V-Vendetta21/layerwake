'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';

type State<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: T };

/**
 * Loads content into a panel of fixed minimum height, so the layout doesn't
 * jump between loading, failure and content. A failure keeps the panel and
 * offers Retry; stale results from an earlier attempt are ignored.
 */
export function RetryableContentBoundary<T>({
  load,
  children,
  minHeight = 160,
  label,
}: {
  load: () => Promise<T>;
  children: (data: T) => ReactNode;
  minHeight?: number;
  label: string;
}) {
  const [state, setState] = useState<State<T>>({ kind: 'loading' });
  const attempt = useRef(0);
  const run = useCallback(() => {
    const id = ++attempt.current;
    setState({ kind: 'loading' });
    load().then(
      (data) => id === attempt.current && setState({ kind: 'ready', data }),
      (e) =>
        id === attempt.current &&
        setState({
          kind: 'error',
          message: e instanceof Error ? e.message : 'It didn’t load.',
        })
    );
  }, [load]);
  useEffect(() => {
    run();
    // Leaving (or loading something else) invalidates any request in flight.
    const attempts = attempt;
    return () => void attempts.current++;
  }, [run]);

  return (
    <Box
      role='region'
      aria-label={label}
      aria-busy={state.kind === 'loading'}
      sx={{
        minHeight,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        p: 2,
      }}
    >
      {state.kind === 'loading' ? (
        <Box aria-label='Loading' role='status'>
          <Skeleton width='60%' height={28} />
          <Skeleton width='90%' />
          <Skeleton width='80%' />
          <Skeleton variant='rounded' height={44} sx={{ mt: 1 }} />
        </Box>
      ) : null}
      {state.kind === 'error' ? (
        <Alert
          severity='error'
          action={
            <Button color='inherit' size='small' onClick={run}>
              Retry
            </Button>
          }
        >
          {state.message}
        </Alert>
      ) : null}
      {state.kind === 'ready' ? children(state.data) : null}
    </Box>
  );
}
