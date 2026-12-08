'use client';

/**
 * Date and time pickers need one adapter for the whole tree. This one uses
 * Day.js, with the UTC and time zone plugins so pickers can show and
 * validate times in a named zone. Built on MUI X Date and Time Pickers
 * (MIT, Community).
 */
import type { ReactNode } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/en-gb';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

dayjs.extend(utc);
dayjs.extend(timezone);

export function LayerwakeDates({ children }: { children: ReactNode }) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale='en-gb'>
      {children}
    </LocalizationProvider>
  );
}
