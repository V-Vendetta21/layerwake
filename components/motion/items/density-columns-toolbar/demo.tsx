import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { DensityColumnsToolbar } from './density-columns-toolbar';

const ROWS = [
  {
    id: 'r1',
    boat: 'Cormorant',
    skipper: 'Ines',
    berth: '14',
    length: '9.2 m',
  },
  { id: 'r2', boat: 'Halyard', skipper: 'Tomas', berth: '7', length: '11 m' },
  { id: 'r3', boat: 'Kestrel', skipper: 'Ada', berth: '22', length: '7.4 m' },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <DensityColumnsToolbar
          caption='Berth list'
          rows={ROWS}
          columns={[
            { field: 'boat', label: 'Boat' },
            { field: 'skipper', label: 'Skipper' },
            { field: 'berth', label: 'Berth' },
            { field: 'length', label: 'Length' },
          ]}
        />
      </Box>
    </LayerwakeMui>
  );
}
