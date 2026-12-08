import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ErrorSummaryForm, type SummaryField } from './error-summary-form';

const FIELDS: SummaryField[] = [
  {
    id: 'esf-boat',
    label: 'Boat name',
    validate: (v) => (v.trim() ? null : 'Enter the boat’s name.'),
  },
  {
    id: 'esf-length',
    label: 'Length overall (m)',
    validate: (v) =>
      /^\d+(\.\d+)?$/.test(v) && Number(v) > 0 && Number(v) < 60
        ? null
        : 'Enter a length between 0 and 60 metres.',
  },
  {
    id: 'esf-email',
    label: 'Owner email',
    type: 'email',
    validate: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        ? null
        : 'Enter an email address, such as owner@crew.example.',
  },
];

export default function Demo() {
  const [sent, setSent] = useState<Record<string, string> | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 2 }}>
        {sent ? (
          <Alert severity='success' onClose={() => setSent(null)}>
            Registered {sent['esf-boat']} ({sent['esf-length']} m). Nothing was
            sent anywhere.
          </Alert>
        ) : (
          <ErrorSummaryForm
            fields={FIELDS}
            onSubmit={setSent}
            submitLabel='Register boat'
          />
        )}
      </Box>
    </LayerwakeMui>
  );
}
