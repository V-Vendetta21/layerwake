import { useState } from 'react';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import MapOutlined from '@mui/icons-material/MapOutlined';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import { LayerwakeMui } from '../../shared/mui-theme';
import { MobileActionNavigation } from './mobile-action-navigation';

function Chat() {
  const [draft, setDraft] = useState('');
  return (
    <TextField
      fullWidth
      size='small'
      label='Message the crew'
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      helperText='Switch area and come back: your draft stays.'
    />
  );
}

export default function Demo() {
  return (
    <LayerwakeMui>
      <MobileActionNavigation
        areas={[
          {
            id: 'home',
            label: 'Home',
            icon: <HomeOutlined />,
            render: () => <Typography>Departure in 4 days.</Typography>,
          },
          {
            id: 'chat',
            label: 'Chat',
            icon: <ChatBubbleOutline />,
            count: 3,
            render: () => <Chat />,
          },
          {
            id: 'map',
            label: 'Map',
            icon: <MapOutlined />,
            render: () => (
              <Typography>Next waypoint: Gull Point, 3.4 nm.</Typography>
            ),
          },
          {
            id: 'me',
            label: 'Profile',
            icon: <PersonOutline />,
            count: 1,
            render: () => (
              <Typography>One certificate expires soon.</Typography>
            ),
          },
        ]}
      />
    </LayerwakeMui>
  );
}
