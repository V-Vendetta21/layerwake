'use client';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

export interface Spacing {
  unit: 4 | 8;
  /** Multiples of the unit. */
  inside: number;
  related: number;
  groups: number;
}

/** Problems with how the three spaces relate, in reading order. */
export function spacingProblems({ inside, related, groups }: Spacing) {
  const out: string[] = [];
  if (related >= groups)
    out.push(
      'Related items are as far apart as separate groups, so the grouping is lost.'
    );
  if (inside > groups)
    out.push('Padding inside a card is larger than the gap between groups.');
  if (groups < related * 1.5 && related < groups)
    out.push(
      'Groups are only slightly further apart than related items; aim for at least 1.5×.'
    );
  return out;
}

const Num = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) => (
  <TextField
    size='small'
    type='number'
    label={label}
    value={value}
    onChange={(e) =>
      onChange(
        Math.max(0, Math.min(12, Math.round(Number(e.target.value) || 0)))
      )
    }
    slotProps={{ htmlInput: { min: 0, max: 12 } }}
  />
);

/**
 * Space is how a layout says what belongs together. Set the padding inside
 * a card, the gap between related items and the gap between groups, on a
 * 4 or 8 px grid; the preview and the checks show whether the grouping
 * still reads. The values are given as CSS custom properties to copy.
 * A Layerwake original.
 */
export function SpacingRelationshipEditor({
  value,
  onChange,
}: {
  value: Spacing;
  onChange: (s: Spacing) => void;
}) {
  const px = (n: number) => n * value.unit;
  const problems = spacingProblems(value);
  const field = (label: string) => (
    <Box sx={{ display: 'grid', gap: `${px(value.related)}px` }}>
      <Box
        sx={{
          height: 10,
          width: '40%',
          bgcolor: 'text.secondary',
          borderRadius: 0.5,
          opacity: 0.6,
        }}
      />
      <Box
        sx={{
          height: 28,
          border: 1,
          borderColor: 'divider',
          borderRadius: 0.5,
          px: 1,
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {label}
      </Box>
    </Box>
  );
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box
        sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <ToggleButtonGroup
          size='small'
          exclusive
          value={value.unit}
          onChange={(_, unit) => unit && onChange({ ...value, unit })}
          aria-label='Grid unit'
        >
          <ToggleButton value={4}>4 px grid</ToggleButton>
          <ToggleButton value={8}>8 px grid</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        <Num
          label='Inside (units)'
          value={value.inside}
          onChange={(inside) => onChange({ ...value, inside })}
        />
        <Num
          label='Related (units)'
          value={value.related}
          onChange={(related) => onChange({ ...value, related })}
        />
        <Num
          label='Groups (units)'
          value={value.groups}
          onChange={(groups) => onChange({ ...value, groups })}
        />
      </Box>
      <Box
        aria-hidden='true'
        sx={{
          p: `${px(value.inside)}px`,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          display: 'grid',
          gap: `${px(value.groups)}px`,
          maxWidth: 360,
        }}
      >
        <Box sx={{ display: 'grid', gap: `${px(value.related)}px` }}>
          {field('Skipper')}
          {field('Phone')}
        </Box>
        <Box sx={{ display: 'grid', gap: `${px(value.related)}px` }}>
          {field('Boat name')}
          {field('Length')}
        </Box>
      </Box>
      <Box
        component='pre'
        sx={{
          m: 0,
          p: 1.5,
          fontSize: 12,
          bgcolor: 'action.hover',
          borderRadius: 1,
          overflow: 'auto',
        }}
      >
        {`--space-inside: ${px(value.inside)}px;\n--space-related: ${px(value.related)}px;\n--space-groups: ${px(value.groups)}px;`}
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {problems.length
          ? problems.join(' ')
          : `Grouping reads clearly: ${px(value.related)} px within groups, ${px(value.groups)} px between them.`}
      </Typography>
    </Box>
  );
}
