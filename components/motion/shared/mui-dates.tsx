'use client';

/**
 * Date and time pickers need one adapter for the whole tree. This one uses
 * Day.js. Built on MUI X Date and Time Pickers (MIT, Community).
 */
import type { ReactNode } from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

export function LayerwakeDates({ children }: { children: ReactNode }) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {children}
    </LocalizationProvider>
  );
}
