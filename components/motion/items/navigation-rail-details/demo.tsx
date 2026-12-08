import Box from '@mui/material/Box';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import MapOutlined from '@mui/icons-material/MapOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import { LayerwakeMui } from '../../shared/mui-theme';
import { NavigationRailDetails } from './navigation-rail-details';

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <NavigationRailDetails
          areas={[
            {
              id: 'plan',
              label: 'Planning',
              icon: <MapOutlined />,
              pages: ['Routes', 'Tides', 'Weather'],
            },
            {
              id: 'crew',
              label: 'Crew',
              icon: <PeopleOutlined />,
              pages: ['Roster', 'Watches'],
            },
            {
              id: 'boat',
              label: 'Boat',
              icon: <BuildOutlined />,
              pages: ['Maintenance', 'Inventory', 'Documents'],
            },
          ]}
        />
      </Box>
    </LayerwakeMui>
  );
}
