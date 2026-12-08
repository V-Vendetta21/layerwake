'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

export interface Spec {
  id: string;
  label: string;
  value: string;
  /** The previous value, when it changed. */
  was?: string;
  detail?: string;
}

/**
 * Specifications as a description list. Rows with more to say expand in
 * place, and one switch hides everything that didn’t change.
 */
export function ExpandableDescriptionList({ specs }: { specs: Spec[] }) {
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const shown = onlyChanged ? specs.filter((s) => s.was !== undefined) : specs;

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <FormControlLabel
        control={
          <Switch
            checked={onlyChanged}
            onChange={(e) => setOnlyChanged(e.target.checked)}
          />
        }
        label={`Only changed values (${specs.filter((s) => s.was !== undefined).length})`}
      />
      <Box component='dl' sx={{ m: 0 }}>
        {shown.map((s) => {
          const expanded = open.includes(s.id);
          return (
            <Box
              key={s.id}
              sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 1,
                  alignItems: 'baseline',
                }}
              >
                <Typography
                  component='dt'
                  variant='body2'
                  color='text.secondary'
                >
                  {s.label}
                </Typography>
                <Typography
                  component='dd'
                  sx={{ m: 0, fontWeight: 600, textAlign: 'right' }}
                >
                  {s.value}
                  {s.was !== undefined ? (
                    <Chip
                      size='small'
                      variant='outlined'
                      label={`was ${s.was}`}
                      sx={{ ml: 1 }}
                    />
                  ) : null}
                </Typography>
              </Box>
              {s.detail ? (
                <>
                  <Button
                    size='small'
                    aria-expanded={expanded}
                    onClick={() =>
                      setOpen(
                        expanded
                          ? open.filter((x) => x !== s.id)
                          : [...open, s.id]
                      )
                    }
                    sx={{ px: 0, minWidth: 0 }}
                  >
                    {expanded ? 'Less' : `More about ${s.label.toLowerCase()}`}
                  </Button>
                  <Collapse in={expanded}>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{ pb: 0.5 }}
                    >
                      {s.detail}
                    </Typography>
                  </Collapse>
                </>
              ) : null}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
