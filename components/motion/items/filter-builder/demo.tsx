import { useState } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  applyRules,
  FilterBuilder,
  type FilterField,
  type FilterRule,
} from './filter-builder';

const FIELDS: FilterField[] = [
  { id: 'name', label: 'Name', type: 'text' },
  { id: 'rig', label: 'Rig', type: 'text' },
  { id: 'length', label: 'Length (m)', type: 'number' },
];
const BOATS = [
  { name: 'Cormorant', rig: 'Sloop', length: 9 },
  { name: 'Gull Point', rig: 'Ketch', length: 14 },
  { name: 'Halyard', rig: 'Cutter', length: 11 },
  { name: 'Kestrel', rig: 'Sloop', length: 7 },
  { name: 'Corsair', rig: 'Yawl', length: 12 },
];

export default function Demo() {
  const [rules, setRules] = useState<FilterRule[]>([
    { id: 'r0', field: 'length', operator: 'gt', value: '8' },
  ]);
  const rows = applyRules(BOATS, rules, FIELDS);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto', display: 'grid', gap: 2 }}>
        <FilterBuilder fields={FIELDS} rules={rules} onChange={setRules} />
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {rows.length} of {BOATS.length} boats match
        </Typography>
        <Table size='small' aria-label='Matching boats'>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Rig</TableCell>
              <TableCell align='right'>Length</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((b) => (
              <TableRow key={b.name}>
                <TableCell>{b.name}</TableCell>
                <TableCell>{b.rig}</TableCell>
                <TableCell align='right'>{b.length} m</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </LayerwakeMui>
  );
}
