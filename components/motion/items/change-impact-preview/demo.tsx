import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ChangeImpactPreview,
  rateImpact,
  type Booking,
} from './change-impact-preview';

const BOOKINGS: Booking[] = [
  { id: 'b1', boat: 'Halyard', nights: 3, paid: false },
  { id: 'b2', boat: 'Kestrel', nights: 2, paid: true },
  { id: 'b3', boat: 'Cormorant', nights: 4, paid: false },
  { id: 'b4', boat: 'Tern', nights: 1, paid: false },
  { id: 'b5', boat: 'Gannet', nights: 5, paid: true },
  { id: 'b6', boat: 'Puffin', nights: 2, paid: false },
  { id: 'b7', boat: 'Skua', nights: 3, paid: false },
  { id: 'b8', boat: 'Petrel', nights: 1, paid: true },
];

export default function Demo() {
  const [rate, setRate] = useState(40);
  const [log, setLog] = useState('Visitor rate: 40 EUR a night.');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <ChangeImpactPreview
          key={rate}
          bookings={BOOKINGS}
          rate={rate}
          onApply={(next) => {
            const { affected } = rateImpact(BOOKINGS, rate, next);
            setRate(next);
            setLog(
              `Applied (simulated): ${next} EUR a night, ${affected.length} bookings updated.`
            );
          }}
        />
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {log}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
