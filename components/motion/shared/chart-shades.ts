import { alpha, type Theme } from '@mui/material/styles';

/**
 * Chart colours in the theme's own ink: graded shades of the text colour,
 * from full strength down. They work on light and dark backgrounds alike.
 * Shade alone shouldn't carry meaning, so pair charts with labels, a legend
 * or a table of exact values.
 */
export function chartShades(theme: Theme, count: number): string[] {
  const steps = [1, 0.7, 0.48, 0.32, 0.2, 0.12];
  return Array.from({ length: count }, (_, i) =>
    alpha(theme.palette.text.primary, steps[i % steps.length])
  );
}
