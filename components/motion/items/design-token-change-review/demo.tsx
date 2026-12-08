import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  DesignTokenChangeReview,
  type Decision,
  type TokenChange,
} from './design-token-change-review';

// Fixture: a proposed refresh of a light palette and spacing.
const CHANGES: TokenChange[] = [
  {
    name: 'color.text.muted',
    kind: 'color',
    before: '#595959',
    after: '#8a8a8a',
    on: '#ffffff',
    usedBy: 42,
  },
  {
    name: 'color.text.subtle',
    kind: 'color',
    before: '#949494',
    after: '#6b6b6b',
    on: '#ffffff',
    usedBy: 9,
  },
  {
    name: 'space.card.inside',
    kind: 'size',
    before: '16px',
    after: '20px',
    usedBy: 18,
  },
  {
    name: 'radius.control',
    kind: 'size',
    before: '6px',
    after: '8px',
    usedBy: 31,
  },
];

export default function Demo() {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <DesignTokenChangeReview
          changes={CHANGES}
          decisions={decisions}
          onDecide={(name, d) => setDecisions((all) => ({ ...all, [name]: d }))}
        />
      </Box>
    </LayerwakeMui>
  );
}
