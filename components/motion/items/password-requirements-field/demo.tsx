import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { PasswordRequirementsField } from './password-requirements-field';

export default function Demo() {
  // A fictional password: nothing is stored or sent.
  const [value, setValue] = useState('');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 380, mx: 'auto' }}>
        <PasswordRequirementsField value={value} onChange={setValue} />
      </Box>
    </LayerwakeMui>
  );
}
