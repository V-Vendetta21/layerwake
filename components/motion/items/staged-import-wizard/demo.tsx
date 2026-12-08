import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { StagedImportWizard, type TargetField } from './staged-import-wizard';

// A local fixture file; nothing is uploaded.
const CSV = `Vessel,Length (m),Home port,Skipper email
Cormorant,9.2,Gull Point,ines@crew.example
Gull Point,14,Harbor,ada@crew.example
Halyard,eleven,Northbay,tomas@crew.example
"Kestrel, the second",7.4,Harbor,not-an-email
Corsair,12.1,Northbay,mei@crew.example`;

const FIELDS: TargetField[] = [
  { id: 'name', label: 'Vessel name', check: (v) => (v ? null : 'missing') },
  {
    id: 'length',
    label: 'Length',
    check: (v) => (/^\d+(\.\d+)?$/.test(v) ? null : `“${v}” is not a number`),
  },
  {
    id: 'email',
    label: 'Skipper email',
    check: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'not an email address',
  },
];

export default function Demo() {
  const [done, setDone] = useState<number | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 620, mx: 'auto' }}>
        {done === null ? (
          <StagedImportWizard
            csv={CSV}
            fields={FIELDS}
            onImport={(rows) => setDone(rows.length)}
          />
        ) : (
          <Alert severity='success' onClose={() => setDone(null)}>
            Imported {done} vessels into this preview.
          </Alert>
        )}
      </Box>
    </LayerwakeMui>
  );
}
