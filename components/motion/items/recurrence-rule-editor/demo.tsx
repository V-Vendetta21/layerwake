import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { RecurrenceRuleEditor, type Rule } from './recurrence-rule-editor';

export default function Demo() {
  const [rule, setRule] = useState<Rule>({
    start: '2027-01-04',
    frequency: 'weekly',
    interval: 1,
    weekdays: [2, 4],
    end: { kind: 'count', count: 8 },
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <RecurrenceRuleEditor value={rule} onChange={setRule} />
      </Box>
    </LayerwakeMui>
  );
}
