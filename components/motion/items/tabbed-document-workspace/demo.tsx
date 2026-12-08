import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { TabbedDocumentWorkspace, type Doc } from './tabbed-document-workspace';

const LIBRARY: Doc[] = [
  {
    id: 'plan',
    title: 'Passage plan',
    body: 'Six legs, 212 nm, leaving on the morning ebb.',
  },
  {
    id: 'crew',
    title: 'Crew roster',
    body: 'Ada (navigator), Ines (skipper), Tomas (engineer).',
  },
  {
    id: 'kit',
    title: 'Kit list',
    body: 'Spare impeller, jib sheet, chart 2C.',
  },
  {
    id: 'log',
    title: 'Logbook',
    body: 'Day 1: reefed early near the headland.',
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 520, mx: 'auto' }}>
        <TabbedDocumentWorkspace
          library={LIBRARY}
          initial={['plan', 'crew', 'kit']}
        />
      </Box>
    </LayerwakeMui>
  );
}
