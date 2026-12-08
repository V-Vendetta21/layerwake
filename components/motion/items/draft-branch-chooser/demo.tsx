import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { DraftBranchChooser, type Draft } from './draft-branch-chooser';

const MAIN = [
  'Welcome to Gull Point marina. Visitors check in at the harbor office on pontoon A between 08:00 and 20:00.',
  'Shore power is 16 A on every pontoon. Showers need a code from the office.',
  'Quiet hours are 22:00 to 07:00.',
];

const DRAFTS: Draft[] = [
  {
    id: 'shorter',
    name: 'Shorter intro',
    author: 'Ines',
    base: 3,
    body: [
      'Welcome! Check in at the office on pontoon A, 08:00–20:00.',
      MAIN[1],
      MAIN[2],
    ],
  },
  {
    id: 'late',
    name: 'Late arrivals',
    author: 'Tomas',
    base: 2,
    body: [
      MAIN[0],
      'Shore power is 16 A on every pontoon. Showers need a code from the office.',
      'Arriving after 20:00? Use any free visitor berth and check in next morning. Quiet hours are 22:00 to 07:00.',
    ],
  },
];

export default function Demo() {
  const [main, setMain] = useState(MAIN);
  const [version, setVersion] = useState(3);
  const [chosen, setChosen] = useState('main');
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 620, mx: 'auto' }}>
        <DraftBranchChooser
          main={main}
          version={version}
          drafts={DRAFTS}
          chosen={chosen}
          onChoose={setChosen}
          onAdopt={(d) => {
            setMain(d.body);
            setVersion((v) => v + 1);
            setChosen('main');
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
