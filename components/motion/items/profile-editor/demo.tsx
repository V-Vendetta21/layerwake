import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ProfileEditor, type Profile } from './profile-editor';

export default function Demo() {
  // A fictional person; saving only updates this preview.
  const [saved, setSaved] = useState<Profile>({
    name: 'Ada Okafor',
    email: 'ada@crew.example',
    role: 'Navigator',
    bio: 'Plans the passages and keeps the log.',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 400, mx: 'auto', display: 'grid', gap: 1 }}>
        <ProfileEditor
          key={JSON.stringify(saved)}
          value={saved}
          onSave={setSaved}
        />
        <Typography variant='caption' color='text.secondary'>
          Saved: {saved.name}, {saved.role} ({saved.email})
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
