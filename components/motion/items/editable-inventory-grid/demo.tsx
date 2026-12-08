import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  EditableInventoryGrid,
  type InventoryItem,
} from './editable-inventory-grid';

export default function Demo() {
  const [rows, setRows] = useState<InventoryItem[]>([
    { id: 'i1', name: 'Spare impeller', quantity: 2 },
    { id: 'i2', name: 'Shackles, 8 mm', quantity: 12 },
    { id: 'i3', name: 'Diesel filter', quantity: 3 },
    { id: 'i4', name: 'Flares', quantity: 6 },
  ]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto', display: 'grid', gap: 1 }}>
        <EditableInventoryGrid rows={rows} onChange={setRows} />
        <Typography variant='caption' color='text.secondary'>
          Stored: {rows.map((r) => `${r.name} ×${r.quantity}`).join(', ')}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
