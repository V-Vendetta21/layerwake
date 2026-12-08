import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { FileDetailsPanel, type FileRecord } from './file-details-panel';

const FILES: FileRecord[] = [
  {
    id: 'f1',
    name: 'Harbor chart.pdf',
    details: [
      ['Size', '2.4 MB'],
      ['Type', 'PDF'],
      ['Owner', 'Ada Okafor'],
      ['Modified', 'Today, 09:12'],
    ],
    tags: ['Charts', 'Shared'],
    activity: [
      { when: 'Today, 09:12', what: 'Ada updated the soundings' },
      { when: 'Monday', what: 'Ines shared with the crew' },
    ],
  },
  {
    id: 'f2',
    name: 'Crew roster.xlsx',
    details: [
      ['Size', '48 KB'],
      ['Type', 'Spreadsheet'],
      ['Owner', 'Ines Duarte'],
      ['Modified', 'Monday'],
    ],
    tags: ['Crew'],
    activity: [{ when: 'Monday', what: 'Ines added the night watch' }],
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto' }}>
        <FileDetailsPanel files={FILES} />
      </Box>
    </LayerwakeMui>
  );
}
