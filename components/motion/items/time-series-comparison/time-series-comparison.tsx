'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import { useTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { LineChart } from '@mui/x-charts/LineChart';
import { chartShades } from '../../shared/chart-shades';

export interface Series {
  id: string;
  label: string;
  /** One value per month, oldest first. */
  values: number[];
}

const MARKS = ['circle', 'square', 'triangle', 'diamond'] as const;

/**
 * Compare series over time. Tick series on or off and choose the period;
 * the legend (the checkboxes), the lines and the summary table stay in
 * step. Lines differ in shade and marker shape, not colour alone.
 */
export function TimeSeriesComparison({
  series,
  months,
  unit,
}: {
  series: Series[];
  months: string[];
  unit: string;
}) {
  const [on, setOn] = useState(series.map((s) => s.id));
  const [span, setSpan] = useState(6);
  const theme = useTheme();
  const colors = chartShades(theme, series.length);
  const labels = months.slice(-span);
  const visible = series.filter((s) => on.includes(s.id));

  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <FormGroup row aria-label='Series'>
          {series.map((s, i) => (
            <FormControlLabel
              key={s.id}
              label={`${s.label} (${MARKS[i % MARKS.length]})`}
              control={
                <Checkbox
                  size='small'
                  checked={on.includes(s.id)}
                  disabled={on.length === 1 && on.includes(s.id)}
                  onChange={(e) =>
                    setOn(
                      e.target.checked
                        ? [...on, s.id]
                        : on.filter((x) => x !== s.id)
                    )
                  }
                  sx={{
                    color: colors[i],
                    '&.Mui-checked': { color: colors[i] },
                  }}
                />
              }
            />
          ))}
        </FormGroup>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={span}
          onChange={(_, v) => v && setSpan(v)}
          aria-label='Period'
        >
          <ToggleButton value={6}>6 months</ToggleButton>
          <ToggleButton value={12}>12 months</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      <Box aria-hidden='true'>
        <LineChart
          height={220}
          xAxis={[{ scaleType: 'point', data: labels }]}
          series={visible.map((s) => {
            const i = series.indexOf(s);
            return {
              id: s.id,
              label: s.label,
              data: s.values.slice(-span),
              color: colors[i],
              shape: MARKS[i % MARKS.length],
              showMark: true,
            };
          })}
          hideLegend
        />
      </Box>
      <Table size='small' aria-label={`Summary, last ${span} months`}>
        <TableHead>
          <TableRow>
            <TableCell>Series</TableCell>
            <TableCell align='right'>
              Latest ({labels[labels.length - 1]})
            </TableCell>
            <TableCell align='right'>Average</TableCell>
            <TableCell align='right'>Total</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {visible.map((s) => {
            const v = s.values.slice(-span);
            const total = v.reduce((a, b) => a + b, 0);
            return (
              <TableRow key={s.id}>
                <TableCell component='th' scope='row'>
                  {s.label}
                </TableCell>
                <TableCell align='right'>
                  {v[v.length - 1]} {unit}
                </TableCell>
                <TableCell align='right'>
                  {(total / v.length).toFixed(1)} {unit}
                </TableCell>
                <TableCell align='right'>
                  {total} {unit}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}
