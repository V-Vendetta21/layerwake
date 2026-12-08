'use client';

import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

export interface TokenChange {
  name: string;
  kind: 'color' | 'size';
  before: string;
  after: string;
  /** For colour tokens used as text: the background they sit on. */
  on?: string;
  usedBy: number;
}

export type Decision = 'accept' | 'reject' | undefined;

const lum = (hex: string) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio between two hex colours. */
export const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** What a change does to text contrast, if it is a text colour. */
export function contrastImpact(c: TokenChange) {
  if (c.kind !== 'color' || !c.on) return null;
  const was = ratio(c.before, c.on);
  const now = ratio(c.after, c.on);
  return {
    was,
    now,
    breaks: was >= 4.5 && now < 4.5,
    fixes: was < 4.5 && now >= 4.5,
  };
}

const Swatch = ({ color, on }: { color: string; on?: string }) => (
  <Box
    component='span'
    aria-hidden='true'
    sx={{
      display: 'inline-grid',
      placeItems: 'center',
      width: 28,
      height: 20,
      borderRadius: 0.5,
      border: 1,
      borderColor: 'divider',
      bgcolor: on ?? color,
      color,
      fontSize: 11,
      fontWeight: 700,
      verticalAlign: 'middle',
    }}
  >
    {on ? 'Aa' : ''}
  </Box>
);

/**
 * Review a proposed set of design token changes one by one. Each change
 * shows its old and new value, how many components use it, and, for text
 * colours, whether it breaks or fixes contrast. Accept or reject each;
 * the summary keeps count. A Layerwake original.
 */
export function DesignTokenChangeReview({
  changes,
  decisions,
  onDecide,
}: {
  changes: TokenChange[];
  decisions: Record<string, Decision>;
  onDecide: (name: string, d: Decision) => void;
}) {
  const accepted = changes.filter((c) => decisions[c.name] === 'accept');
  const rejected = changes.filter((c) => decisions[c.name] === 'reject').length;
  const open = changes.length - accepted.length - rejected;
  const breaking = accepted.filter((c) => contrastImpact(c)?.breaks).length;

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      {changes.map((c) => {
        const impact = contrastImpact(c);
        return (
          <Box
            key={c.name}
            role='group'
            aria-label={c.name}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              gap: 1,
              alignItems: 'center',
              p: 1.25,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component='code'
                sx={{ fontWeight: 700, fontSize: 13 }}
              >
                {c.name}
              </Typography>
              <Typography
                variant='body2'
                sx={{
                  display: 'flex',
                  gap: 0.75,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {c.kind === 'color' ? (
                  <Swatch color={c.before} on={c.on} />
                ) : null}
                {c.before} →{' '}
                {c.kind === 'color' ? (
                  <Swatch color={c.after} on={c.on} />
                ) : null}
                {c.after}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                Used by {c.usedBy} components
                {impact
                  ? `. Contrast ${impact.was.toFixed(2)} → ${impact.now.toFixed(2)}:1`
                  : ''}
                {impact?.breaks
                  ? ' — fails AA for body text'
                  : impact?.fixes
                    ? ' — now passes AA'
                    : ''}
              </Typography>
            </Box>
            <ToggleButtonGroup
              size='small'
              exclusive
              value={decisions[c.name] ?? null}
              onChange={(_, d) => onDecide(c.name, d ?? undefined)}
              aria-label={`Decision for ${c.name}`}
            >
              <ToggleButton value='accept'>Accept</ToggleButton>
              <ToggleButton value='reject'>Reject</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        );
      })}
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {accepted.length} accepted, {rejected} rejected, {open} to review.
        {breaking
          ? ` ${breaking} accepted change${breaking === 1 ? ' breaks' : 's break'} text contrast.`
          : ''}
      </Typography>
    </Box>
  );
}
