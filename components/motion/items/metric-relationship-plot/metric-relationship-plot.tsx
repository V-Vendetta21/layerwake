'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import { useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ScatterChart } from '@mui/x-charts/ScatterChart';
import { chartShades } from '../../shared/chart-shades';

export interface MetricDef {
  id: string;
  label: string;
  unit: string;
}

/** Pearson correlation of two equal-length series. */
export function correlation(a: number[], b: number[]) {
  const n = a.length;
  const ma = a.reduce((s, x) => s + x, 0) / n;
  const mb = b.reduce((s, x) => s + x, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return da && db ? num / Math.sqrt(da * db) : 0;
}

/**
 * Plot one metric against another. Choose the axes; the points, a plain
 * description of the relationship and a table of exact values all update.
 */
export function MetricRelationshipPlot<
  R extends { id: string; label: string } & Record<string, string | number>,
>({ rows, metrics }: { rows: R[]; metrics: MetricDef[] }) {
  const [x, setX] = useState(metrics[0].id);
  const [y, setY] = useState(metrics[1].id);
  const theme = useTheme();
  const mx = metrics.find((m) => m.id === x)!;
  const my = metrics.find((m) => m.id === y)!;
  const r = correlation(
    rows.map((row) => Number(row[x])),
    rows.map((row) => Number(row[y]))
  );
  const strength =
    Math.abs(r) > 0.7 ? 'strong' : Math.abs(r) > 0.4 ? 'moderate' : 'weak';
  const axis = (
    id: string,
    set: (v: string) => void,
    label: string,
    other: string
  ) => (
    <TextField
      select
      size='small'
      label={label}
      value={id}
      onChange={(e) => set(e.target.value)}
      sx={{ minWidth: 150 }}
    >
      {metrics.map((m) => (
        <MenuItem key={m.id} value={m.id} disabled={m.id === other}>
          {m.label}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {axis(x, setX, 'Across (x)', y)}
        {axis(y, setY, 'Up (y)', x)}
      </Box>
      <Typography role='status' variant='body2'>
        {strength[0].toUpperCase() + strength.slice(1)}{' '}
        {r >= 0 ? 'positive' : 'negative'} relationship (r = {r.toFixed(2)}): as{' '}
        {mx.label.toLowerCase()} rises, {my.label.toLowerCase()} tends to{' '}
        {r >= 0 ? 'rise' : 'fall'}.
      </Typography>
      <Box aria-hidden='true'>
        <ScatterChart
          height={220}
          series={[
            {
              data: rows.map((row) => ({
                id: row.id,
                x: Number(row[x]),
                y: Number(row[y]),
              })),
              color: chartShades(theme, 1)[0],
              label: 'Passages',
            },
          ]}
          xAxis={[{ label: `${mx.label} (${mx.unit})` }]}
          yAxis={[{ label: `${my.label} (${my.unit})` }]}
          hideLegend
        />
      </Box>
      <Table size='small' aria-label='Values plotted'>
        <TableHead>
          <TableRow>
            <TableCell>Passage</TableCell>
            <TableCell align='right'>
              {mx.label} ({mx.unit})
            </TableCell>
            <TableCell align='right'>
              {my.label} ({my.unit})
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.label}</TableCell>
              <TableCell align='right'>{row[x]}</TableCell>
              <TableCell align='right'>{row[y]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
