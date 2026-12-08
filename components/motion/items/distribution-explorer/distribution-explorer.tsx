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
import { BarChart } from '@mui/x-charts/BarChart';
import { chartShades } from '../../shared/chart-shades';

export interface Bin {
  from: number;
  to: number;
  count: number;
}

/** Counts values into equal-width bins; the last bin includes its upper edge. */
export function histogram(values: number[], width: number): Bin[] {
  if (!values.length || width <= 0) return [];
  const min = Math.floor(Math.min(...values) / width) * width;
  const max = Math.max(...values);
  const bins: Bin[] = [];
  for (let from = min; from <= max; from += width)
    bins.push({ from, to: from + width, count: 0 });
  for (const v of values)
    bins[Math.min(bins.length - 1, Math.floor((v - min) / width))].count++;
  return bins;
}

/**
 * Explore how a sample is distributed. Choose a data set and bin width; the
 * counts are recomputed and shown both as bars and as a table of exact
 * counts, so nothing depends on reading the chart.
 */
export function DistributionExplorer({
  samples,
  unit,
}: {
  samples: Record<string, number[]>;
  unit: string;
}) {
  const names = Object.keys(samples);
  const [name, setName] = useState(names[0]);
  const [width, setWidth] = useState(2);
  const theme = useTheme();
  const bins = histogram(samples[name], width);
  const label = (b: Bin) => `${b.from}–${b.to}`;

  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField
          select
          size='small'
          label='Sample'
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          {names.map((n) => (
            <MenuItem key={n} value={n}>
              {n}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size='small'
          label={`Bin width (${unit})`}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          sx={{ minWidth: 140 }}
        >
          {[1, 2, 5].map((w) => (
            <MenuItem key={w} value={w}>
              {w}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Typography role='status' variant='body2'>
        {samples[name].length} values in {bins.length} bins; the busiest is{' '}
        {label(bins.reduce((a, b) => (b.count > a.count ? b : a)))} {unit}.
      </Typography>
      <Box aria-hidden='true'>
        <BarChart
          height={200}
          xAxis={[{ scaleType: 'band', data: bins.map(label), label: unit }]}
          series={[
            {
              data: bins.map((b) => b.count),
              label: 'Count',
              color: chartShades(theme, 1)[0],
            },
          ]}
          hideLegend
          margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
        />
      </Box>
      <Table size='small' aria-label={`${name}: counts per bin`}>
        <TableHead>
          <TableRow>
            <TableCell>Range ({unit})</TableCell>
            <TableCell align='right'>Count</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bins.map((b) => (
            <TableRow key={b.from}>
              <TableCell>{label(b)}</TableCell>
              <TableCell align='right'>{b.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
