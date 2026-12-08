import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SelectablePricingTable, type Plan } from './selectable-pricing-table';

const PLANS: Plan[] = [
  {
    id: 'crew',
    name: 'Crew',
    monthly: 8,
    yearly: 80,
    features: ['3 boats', 'Shared logbook'],
  },
  {
    id: 'club',
    name: 'Club',
    monthly: 24,
    yearly: 240,
    features: ['20 boats', 'Berth planner', 'Exports'],
  },
];

export default function Demo() {
  const [result, setResult] = useState<string | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <SelectablePricingTable
          plans={PLANS}
          onChoose={(plan, period) =>
            setResult(
              `Simulated: ${plan.name}, billed ${period} at €${period === 'yearly' ? plan.yearly : plan.monthly}. No payment was taken.`
            )
          }
        />
        {result ? (
          <Alert
            severity='success'
            role='status'
            onClose={() => setResult(null)}
          >
            {result}
          </Alert>
        ) : null}
      </Box>
    </LayerwakeMui>
  );
}
