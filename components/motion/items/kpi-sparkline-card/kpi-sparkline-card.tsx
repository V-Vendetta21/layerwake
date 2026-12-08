'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Collapse from '@mui/material/Collapse';
import Link from '@mui/material/Link';
import { useTheme } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import TrendingDown from '@mui/icons-material/TrendingDown';
import TrendingFlat from '@mui/icons-material/TrendingFlat';
import TrendingUp from '@mui/icons-material/TrendingUp';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { chartShades } from '../../shared/chart-shades';

export interface KpiPeriod {
  id: string;
  label: string;
  /** One value per day, oldest first. */
  values: number[];
  /** The previous period's total, for the change label. */
  previous: number;
}

/**
 * A metric with its trend. Choose a period and the total, the change against
 * the previous period and the sparkline all follow; the exact daily values
 * are one click away as a list.
 */
export function KpiSparklineCard({
  title,
  unit,
  periods,
}: {
  title: string;
  unit: string;
  periods: KpiPeriod[];
}) {
  const [id, setId] = useState(periods[0].id);
  const [showValues, setShowValues] = useState(false);
  const theme = useTheme();
  const p = periods.find((x) => x.id === id)!;
  const total = p.values.reduce((a, b) => a + b, 0);
  const change = p.previous ? ((total - p.previous) / p.previous) * 100 : 0;
  const trend = change > 0.5 ? 'up' : change < -0.5 ? 'down' : 'flat';

  return (
    <Card variant='outlined'>
      <CardContent sx={{ display: 'grid', gap: 1 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
          <ToggleButtonGroup
            size='small'
            exclusive
            value={id}
            onChange={(_, v) => v && setId(v)}
            aria-label='Period'
          >
            {periods.map((x) => (
              <ToggleButton key={x.id} value={x.id}>
                {x.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <Box role='status'>
          <Typography variant='h4' component='p' sx={{ fontWeight: 800 }}>
            {total.toLocaleString('en-GB')} {unit}
          </Typography>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
          >
            {trend === 'up' ? (
              <TrendingUp fontSize='small' />
            ) : trend === 'down' ? (
              <TrendingDown fontSize='small' />
            ) : (
              <TrendingFlat fontSize='small' />
            )}
            {Math.abs(change).toFixed(1)}%{' '}
            {trend === 'flat' ? 'unchanged' : trend === 'up' ? 'more' : 'less'}{' '}
            than the previous {p.label}
          </Typography>
        </Box>
        <Box aria-hidden='true'>
          <SparkLineChart
            data={p.values}
            height={56}
            area
            curve='natural'
            color={chartShades(theme, 1)[0]}
            showHighlight
            showTooltip
          />
        </Box>
        <Link
          component='button'
          variant='body2'
          onClick={() => setShowValues(!showValues)}
          aria-expanded={showValues}
          sx={{ justifySelf: 'start' }}
        >
          {showValues ? 'Hide' : 'Show'} daily values
        </Link>
        <Collapse in={showValues}>
          <Box
            component='ol'
            aria-label={`Daily ${title.toLowerCase()}`}
            sx={{
              m: 0,
              pl: 3,
              columns: 3,
              fontSize: 13,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {p.values.map((v, i) => (
              <li key={i}>
                {v} {unit}
              </li>
            ))}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
