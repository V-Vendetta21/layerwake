import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SpacingRelationshipEditor,
  type Spacing,
} from './spacing-relationship-editor';

export default function Demo() {
  const [value, setValue] = useState<Spacing>({
    unit: 4,
    inside: 4,
    related: 2,
    groups: 6,
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <SpacingRelationshipEditor value={value} onChange={setValue} />
      </Box>
    </LayerwakeMui>
  );
}
