import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { NotificationCenter, type Notice } from './notification-center';

export default function Demo() {
  const [notices, setNotices] = useState<Notice[]>([
    {
      id: 'n1',
      title: 'Gale warning for tonight',
      when: '10 min ago',
      read: false,
    },
    {
      id: 'n2',
      title: 'Ada shared the passage plan',
      when: '1 h ago',
      read: false,
    },
    { id: 'n3', title: 'Berth 14 is confirmed', when: 'Yesterday', read: true },
  ]);
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 380,
          mx: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Typography sx={{ fontWeight: 700 }}>Harbor app</Typography>
        <NotificationCenter notices={notices} onChange={setNotices} />
      </Box>
    </LayerwakeMui>
  );
}
