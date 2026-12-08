import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ReversibleBulkAction,
  type BulkRecord,
} from './reversible-bulk-action';

export default function Demo() {
  const [records, setRecords] = useState<BulkRecord[]>([
    { id: 'b1', name: 'Cormorant', status: 'Waiting' },
    { id: 'b2', name: 'Gull Point', status: 'Approved' },
    { id: 'b3', name: 'Halyard', status: 'Waiting' },
    { id: 'b4', name: 'Kestrel', status: 'Waiting' },
  ]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', pb: 8 }}>
        <ReversibleBulkAction
          records={records}
          onChange={setRecords}
          actions={[
            { label: 'Approve', status: 'Approved' },
            { label: 'Decline', status: 'Declined' },
          ]}
        />
      </Box>
    </LayerwakeMui>
  );
}
