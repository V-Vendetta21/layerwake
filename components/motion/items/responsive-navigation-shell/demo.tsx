import { useState } from 'react';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ResponsiveNavigationShell } from './responsive-navigation-shell';

const ROUTES = [
  { id: 'plan', label: 'Passage plan' },
  { id: 'crew', label: 'Crew' },
  { id: 'log', label: 'Logbook' },
  { id: 'kit', label: 'Kit list' },
];
const BODY: Record<string, string> = {
  plan: 'Six legs, 212 nm. Next: Gull Point at dawn.',
  crew: 'Ada, Ines and Tomas are aboard.',
  log: 'Last entry: reefed early near the headland.',
  kit: 'Two items to buy before departure.',
};

export default function Demo() {
  const [route, setRoute] = useState('plan');
  const [width, setWidth] = useState(100);
  return (
    <LayerwakeMui>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <Box sx={{ px: 1 }}>
          <Typography id='shell-width' variant='caption'>
            Frame width: {width}%
          </Typography>
          <Slider
            aria-labelledby='shell-width'
            value={width}
            min={40}
            max={100}
            onChange={(_, v) => setWidth(v as number)}
          />
        </Box>
        <Box sx={{ width: `${width}%`, mx: 'auto' }}>
          <ResponsiveNavigationShell
            title='Voyage'
            routes={ROUTES}
            route={route}
            onRouteChange={setRoute}
          >
            <Typography sx={{ fontWeight: 700 }}>
              {ROUTES.find((r) => r.id === route)!.label}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {BODY[route]}
            </Typography>
          </ResponsiveNavigationShell>
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
