import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  CreateOrSelectField,
  type LabelOption,
} from './create-or-select-field';

const START: LabelOption[] = [
  { id: 'l1', name: 'Rigging' },
  { id: 'l2', name: 'Safety' },
  { id: 'l3', name: 'Provisioning' },
];

export default function Demo() {
  const [labels, setLabels] = useState(START);
  const [value, setValue] = useState<LabelOption | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 380, mx: 'auto', display: 'grid', gap: 2 }}>
        <CreateOrSelectField
          label='Task label'
          options={labels}
          value={value}
          onChange={setValue}
          onCreate={(name) => {
            const created = { id: `l${labels.length + 1}`, name };
            setLabels((all) => [...all, created]);
            return created;
          }}
        />
        <Typography role='status' variant='body2' color='text.secondary'>
          {value ? `Label: ${value.name}` : 'No label chosen.'} ·{' '}
          {labels.length} labels exist.
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
