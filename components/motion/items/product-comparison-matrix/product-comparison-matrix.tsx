'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

export interface Product {
  id: string;
  name: string;
  values: Record<string, string>;
}

/**
 * Compare up to three products. Rows whose values differ are marked, and a
 * switch hides rows that are the same everywhere.
 */
export function ProductComparisonMatrix({
  products,
  features,
  limit = 3,
}: {
  products: Product[];
  features: { id: string; label: string }[];
  limit?: number;
}) {
  const [chosen, setChosen] = useState<string[]>(
    products.slice(0, 2).map((p) => p.id)
  );
  const [onlyDiff, setOnlyDiff] = useState(false);
  const cols = products.filter((p) => chosen.includes(p.id));
  const differs = (f: string) => new Set(cols.map((p) => p.values[f])).size > 1;
  const rows = features.filter((f) => !onlyDiff || differs(f.id));

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <FormGroup row aria-label='Products to compare'>
        {products.map((p) => {
          const on = chosen.includes(p.id);
          return (
            <FormControlLabel
              key={p.id}
              label={p.name}
              disabled={!on && chosen.length >= limit}
              control={
                <Checkbox
                  checked={on}
                  onChange={() =>
                    setChosen(
                      on ? chosen.filter((x) => x !== p.id) : [...chosen, p.id]
                    )
                  }
                />
              }
            />
          );
        })}
      </FormGroup>
      <Typography role='status' variant='caption' color='text.secondary'>
        Comparing {cols.length} of up to {limit}
        {chosen.length >= limit ? ' · remove one to add another' : ''}
      </Typography>
      <FormControlLabel
        control={
          <Checkbox
            checked={onlyDiff}
            onChange={(e) => setOnlyDiff(e.target.checked)}
          />
        }
        label='Only show differences'
      />
      {cols.length < 2 ? (
        <Typography variant='body2' color='text.secondary'>
          Choose at least two products to compare.
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size='small' aria-label='Comparison'>
            <TableHead>
              <TableRow>
                <TableCell>Feature</TableCell>
                {cols.map((p) => (
                  <TableCell key={p.id} sx={{ fontWeight: 700 }}>
                    {p.name}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((f) => (
                <TableRow key={f.id}>
                  <TableCell component='th' scope='row'>
                    {f.label}
                    {differs(f.id) ? (
                      <Chip
                        size='small'
                        label='Differs'
                        variant='outlined'
                        sx={{ ml: 1 }}
                      />
                    ) : null}
                  </TableCell>
                  {cols.map((p) => (
                    <TableCell
                      key={p.id}
                      sx={{ fontWeight: differs(f.id) ? 700 : 400 }}
                    >
                      {p.values[f.id]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Box>
  );
}
