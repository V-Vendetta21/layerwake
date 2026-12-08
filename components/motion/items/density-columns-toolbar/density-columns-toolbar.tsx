'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

export type Density = 'compact' | 'standard' | 'comfortable';
const PADDING: Record<Density, string> = {
  compact: '4px 12px',
  standard: '8px 16px',
  comfortable: '14px 16px',
};

/**
 * A plain MUI table with its own toolbar: choose row density and which
 * columns show. The first column can't be hidden, so the table never loses
 * its row labels; Reset restores the defaults.
 */
export function DensityColumnsToolbar<
  R extends Record<string, string | number>,
>({
  columns,
  rows,
  caption,
}: {
  columns: { field: keyof R & string; label: string }[];
  rows: (R & { id: string })[];
  caption: string;
}) {
  const [density, setDensity] = useState<Density>('standard');
  const [hidden, setHidden] = useState<string[]>([]);
  const shown = columns.filter((c) => !hidden.includes(c.field));
  const changed = density !== 'standard' || hidden.length > 0;

  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}
    >
      <Box
        sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <ToggleButtonGroup
          size='small'
          exclusive
          value={density}
          onChange={(_, v) => v && setDensity(v)}
          aria-label='Row density'
        >
          <ToggleButton value='compact'>Compact</ToggleButton>
          <ToggleButton value='standard'>Standard</ToggleButton>
          <ToggleButton value='comfortable'>Comfortable</ToggleButton>
        </ToggleButtonGroup>
        <Button
          size='small'
          disabled={!changed}
          onClick={() => {
            setDensity('standard');
            setHidden([]);
          }}
        >
          Reset
        </Button>
      </Box>
      <FormGroup row aria-label='Visible columns'>
        {columns.map((c, i) => (
          <FormControlLabel
            key={c.field}
            label={c.label}
            disabled={i === 0}
            control={
              <Checkbox
                size='small'
                checked={!hidden.includes(c.field)}
                onChange={(e) =>
                  setHidden(
                    e.target.checked
                      ? hidden.filter((h) => h !== c.field)
                      : [...hidden, c.field]
                  )
                }
              />
            }
          />
        ))}
      </FormGroup>
      <Box sx={{ overflowX: 'auto' }}>
        <Table
          aria-label={caption}
          data-density={density}
          sx={{
            '& td, & th': {
              p: PADDING[density],
              transition: (t) => t.transitions.create('padding'),
            },
          }}
        >
          <TableHead>
            <TableRow>
              {shown.map((c) => (
                <TableCell key={c.field} sx={{ fontWeight: 700 }}>
                  {c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                {shown.map((c, i) => (
                  <TableCell
                    key={c.field}
                    component={i === 0 ? 'th' : 'td'}
                    scope={i === 0 ? 'row' : undefined}
                  >
                    {r[c.field]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
