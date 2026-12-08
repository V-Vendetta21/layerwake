import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  SearchableSectionNavigator,
  type Section,
} from './searchable-section-navigator';

const OUTLINE: Section[] = [
  {
    id: 'start',
    title: 'Getting started',
    children: [
      { id: 'install', title: 'Installing the app' },
      { id: 'first', title: 'Your first passage' },
    ],
  },
  {
    id: 'plan',
    title: 'Planning',
    children: [
      { id: 'routes', title: 'Routes and waypoints' },
      {
        id: 'tides',
        title: 'Tides and currents',
        children: [
          { id: 'tidal-gates', title: 'Tidal gates' },
          { id: 'springs', title: 'Springs and neaps' },
        ],
      },
    ],
  },
  {
    id: 'safety',
    title: 'Safety',
    children: [
      { id: 'mob', title: 'Man overboard drill' },
      { id: 'weather', title: 'Weather warnings' },
    ],
  },
];
const flat = (s: Section[]): Section[] =>
  s.flatMap((x) => [x, ...flat(x.children ?? [])]);

export default function Demo() {
  const [value, setValue] = useState('start');
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 520,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <SearchableSectionNavigator
          sections={OUTLINE}
          value={value}
          onChange={setValue}
        />
        <Box
          role='status'
          sx={{
            p: 2,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            alignSelf: 'start',
          }}
        >
          <Typography variant='overline' color='text.secondary'>
            Reading
          </Typography>
          <Typography sx={{ fontWeight: 700 }}>
            {flat(OUTLINE).find((s) => s.id === value)!.title}
          </Typography>
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
