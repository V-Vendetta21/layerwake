import Box from '@mui/material/Box';
import type { GridColDef } from '@mui/x-data-grid';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SearchableRecordsGrid } from './searchable-records-grid';

interface Boat {
  id: string;
  name: string;
  rig: string;
  length: number;
  port: string;
}
const NAMES = [
  'Cormorant',
  'Gull Point',
  'Halyard',
  'Kestrel',
  'Corsair',
  'Tern',
  'Petrel',
  'Gannet',
  'Shearwater',
  'Fulmar',
  'Skua',
  'Puffin',
];
const RIGS = ['Sloop', 'Ketch', 'Cutter', 'Yawl'];
const PORTS = ['Harbor', 'Gull Point', 'Northbay'];
const ROWS: Boat[] = NAMES.map((name, i) => ({
  id: `b${i}`,
  name,
  rig: RIGS[i % 4],
  length: 7 + ((i * 5) % 9),
  port: PORTS[i % 3],
}));
const COLUMNS: GridColDef<Boat>[] = [
  { field: 'name', headerName: 'Boat', flex: 1, minWidth: 110 },
  { field: 'rig', headerName: 'Rig', width: 90 },
  { field: 'length', headerName: 'Length (m)', type: 'number', width: 110 },
  { field: 'port', headerName: 'Home port', width: 120 },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 640, mx: 'auto' }}>
        <SearchableRecordsGrid rows={ROWS} columns={COLUMNS} label='Fleet' />
      </Box>
    </LayerwakeMui>
  );
}
