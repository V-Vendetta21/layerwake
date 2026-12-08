'use client';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { PieChart } from '@mui/x-charts/PieChart';
import { chartShades } from '../../shared/chart-shades';

export interface Slice {
  id: string;
  label: string;
  value: number;
  detail: string;
}

/**
 * A donut and a list that stay in step: choose a category in either one and
 * both highlight it, with its share and detail shown below. The list is the
 * accessible way in; the chart repeats it visually.
 */
export function SelectableDonutBreakdown({
  slices,
  value,
  onChange,
  unit,
  title,
}: {
  slices: Slice[];
  value: string | null;
  onChange: (id: string | null) => void;
  unit: string;
  title: string;
}) {
  const theme = useTheme();
  const colors = chartShades(theme, slices.length);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const index = slices.findIndex((s) => s.id === value);
  const chosen = slices[index];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: '200px minmax(0, 1fr)',
        },
        gap: 2,
        alignItems: 'center',
      }}
    >
      <Box aria-hidden='true' sx={{ height: 200 }}>
        <PieChart
          height={200}
          hideLegend
          colors={colors}
          series={[
            {
              id: 'slices',
              innerRadius: 52,
              outerRadius: 90,
              paddingAngle: 2,
              cornerRadius: 4,
              data: slices.map((s, i) => ({
                id: s.id,
                value: s.value,
                label: s.label,
                color: colors[i],
              })),
              highlightScope: { highlight: 'item', fade: 'global' },
            },
          ]}
          highlightedItem={
            index >= 0 ? { seriesId: 'slices', dataIndex: index } : null
          }
          onItemClick={(_, item) =>
            onChange(
              slices[item.dataIndex]?.id === value
                ? null
                : (slices[item.dataIndex]?.id ?? null)
            )
          }
        />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <List dense aria-label={title}>
          {slices.map((s, i) => (
            <ListItemButton
              key={s.id}
              selected={s.id === value}
              aria-pressed={s.id === value}
              onClick={() => onChange(s.id === value ? null : s.id)}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: 0.5,
                  bgcolor: colors[i],
                  mr: 1.5,
                  flex: 'none',
                  border: 1,
                  borderColor: 'divider',
                }}
              />
              <ListItemText primary={s.label} />
              <Typography
                variant='body2'
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {s.value} {unit} · {Math.round((s.value / total) * 100)}%
              </Typography>
            </ListItemButton>
          ))}
        </List>
        <Typography role='status' variant='body2' color='text.secondary'>
          {chosen
            ? `${chosen.label}: ${chosen.value} ${unit} of ${total} (${Math.round((chosen.value / total) * 100)}%). ${chosen.detail}`
            : `Total ${total} ${unit}. Choose a category for details.`}
        </Typography>
      </Box>
    </Box>
  );
}
