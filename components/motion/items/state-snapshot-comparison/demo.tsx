import { useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  StateSnapshotComparison,
  type Flat,
} from './state-snapshot-comparison';

const LABELS = { boat: 'Boat', guests: 'Guests', shore: 'Shore power' };

export default function Demo() {
  const [state, setState] = useState<Flat>({
    boat: 'Halyard',
    guests: 2,
    shore: false,
  });
  const [snapshot, setSnapshot] = useState<Flat | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 460, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <TextField
            size='small'
            label='Boat'
            value={state.boat}
            onChange={(e) => setState({ ...state, boat: e.target.value })}
            sx={{ width: 150 }}
          />
          <TextField
            size='small'
            type='number'
            label='Guests'
            value={state.guests}
            onChange={(e) =>
              setState({ ...state, guests: Number(e.target.value) })
            }
            sx={{ width: 100 }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={!!state.shore}
                onChange={(e) =>
                  setState({ ...state, shore: e.target.checked })
                }
              />
            }
            label='Shore power'
          />
        </Box>
        <StateSnapshotComparison
          current={state}
          snapshot={snapshot}
          labels={LABELS}
          onSnapshot={() => setSnapshot({ ...state })}
          onRestore={() => snapshot && setState({ ...snapshot })}
        />
      </Box>
    </LayerwakeMui>
  );
}
