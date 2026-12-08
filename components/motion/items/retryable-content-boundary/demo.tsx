import { useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { RetryableContentBoundary } from './retryable-content-boundary';

interface Forecast {
  wind: string;
  sea: string;
  advice: string;
}

export default function Demo() {
  const tries = useRef(0);
  // Simulated: the first attempt fails, the second succeeds.
  const load = useCallback(
    () =>
      new Promise<Forecast>((resolve, reject) => {
        const n = ++tries.current;
        window.setTimeout(
          () =>
            n === 1
              ? reject(new Error('The forecast service timed out.'))
              : resolve({
                  wind: 'W 15–20 kn',
                  sea: 'Moderate, 1.5 m',
                  advice: 'Reef before the headland.',
                }),
          700
        );
      }),
    []
  );
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 400, mx: 'auto' }}>
        <RetryableContentBoundary label='Inshore forecast' load={load}>
          {(f) => (
            <Box role='status'>
              <Typography sx={{ fontWeight: 700 }}>Inshore forecast</Typography>
              <Typography variant='body2'>Wind {f.wind}</Typography>
              <Typography variant='body2'>Sea {f.sea}</Typography>
              <Typography variant='body2' color='text.secondary'>
                {f.advice}
              </Typography>
            </Box>
          )}
        </RetryableContentBoundary>
      </Box>
    </LayerwakeMui>
  );
}
