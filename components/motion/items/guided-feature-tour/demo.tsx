import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { GuidedFeatureTour } from './guided-feature-tour';

export default function Demo() {
  const search = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const share = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('Tour not started.');
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 440,
          mx: 'auto',
          display: 'grid',
          gap: 2,
          '& [data-tour-target]': {
            outline: '2px dashed',
            outlineColor: 'text.primary',
            outlineOffset: 3,
            borderRadius: 1,
          },
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            ref={search}
            size='small'
            label='Search the log'
            sx={{ flex: 1 }}
          />
          <Button ref={add} variant='outlined'>
            Add entry
          </Button>
          <Button ref={share}>Share</Button>
        </Box>
        <Button
          variant='contained'
          onClick={() => setOpen(true)}
          sx={{ justifySelf: 'start' }}
        >
          Start the tour
        </Button>
        <Typography role='status' variant='body2' color='text.secondary'>
          {result}
        </Typography>
        <GuidedFeatureTour
          open={open}
          onClose={(finished) => {
            setOpen(false);
            setResult(finished ? 'Tour finished.' : 'Tour skipped.');
          }}
          steps={[
            {
              target: search,
              title: 'Search everything',
              body: 'Find any entry by place, person or date.',
            },
            {
              target: add,
              title: 'Add an entry',
              body: 'Log weather, position and notes in one go.',
            },
            {
              target: share,
              title: 'Share with the crew',
              body: 'Everyone aboard sees the log as you write it.',
            },
          ]}
        />
      </Box>
    </LayerwakeMui>
  );
}
