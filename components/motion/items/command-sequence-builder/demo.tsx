import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  CommandSequenceBuilder,
  type Command,
} from './command-sequence-builder';

const COMMANDS: Command[] = [
  { id: 'check', label: 'Check berth is free' },
  { id: 'confirm', label: 'Confirm booking', after: ['check'] },
  { id: 'invoice', label: 'Send invoice', after: ['confirm'] },
  { id: 'notify', label: 'Notify harbor office', after: ['confirm'] },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 480, mx: 'auto' }}>
        <CommandSequenceBuilder
          commands={COMMANDS}
          initial={['check', 'invoice', 'confirm']}
        />
      </Box>
    </LayerwakeMui>
  );
}
