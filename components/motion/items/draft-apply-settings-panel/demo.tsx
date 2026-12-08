import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  DraftApplySettingsPanel,
  type SyncSettings,
} from './draft-apply-settings-panel';

export default function Demo() {
  const [applied, setApplied] = useState<SyncSettings>({
    autoSync: true,
    interval: 15,
    wifiOnly: false,
    conflicts: 'ask',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 440, mx: 'auto' }}>
        <DraftApplySettingsPanel
          key={JSON.stringify(applied)}
          applied={applied}
          onApply={setApplied}
        />
      </Box>
    </LayerwakeMui>
  );
}
