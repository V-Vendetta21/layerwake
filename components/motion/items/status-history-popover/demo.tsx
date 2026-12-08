import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  StatusHistoryPopover,
  type Transition,
} from './status-history-popover';

const NEXT: Record<string, string[]> = {
  Requested: ['Approved', 'Declined'],
  Approved: ['Paid', 'Cancelled'],
  Paid: ['Completed'],
};

export default function Demo() {
  const [history, setHistory] = useState<Transition[]>([
    { from: null, to: 'Requested', at: 'Mon 09:12', by: 'Ines' },
    { from: 'Requested', to: 'Approved', at: 'Mon 14:40', by: 'Harbor office' },
  ]);
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 380,
          mx: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          p: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700 }}>Berth 14, December</Typography>
          <Typography role='status' variant='body2' color='text.secondary'>
            {history.length} status changes
          </Typography>
        </Box>
        <StatusHistoryPopover
          label='Booking'
          history={history}
          next={NEXT}
          onTransition={(to) =>
            setHistory((h) => [
              ...h,
              {
                from: h[h.length - 1].to,
                to,
                at: 'Just now',
                by: 'You (simulated)',
              },
            ])
          }
        />
      </Box>
    </LayerwakeMui>
  );
}
