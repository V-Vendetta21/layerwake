import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ContactPreferencesForm,
  type ContactPreferences,
} from './contact-preferences-form';

const TOPICS = [
  { id: 'weather', label: 'Weather warnings' },
  { id: 'berth', label: 'Berth changes' },
  { id: 'events', label: 'Club events' },
];

export default function Demo() {
  const [prefs, setPrefs] = useState<ContactPreferences>({
    channels: { email: true, sms: false, push: true },
    topics: ['weather', 'berth'],
    quiet: { enabled: false, from: '22:00', to: '07:00' },
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 440, mx: 'auto' }}>
        <ContactPreferencesForm
          value={prefs}
          onSave={setPrefs}
          topics={TOPICS}
        />
      </Box>
    </LayerwakeMui>
  );
}
