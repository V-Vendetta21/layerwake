import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { MediaLibraryBrowser, type MediaItem } from './media-library-browser';

// Local fixtures drawn as inline SVG, so nothing is downloaded and the
// license is ours to give.
const art = (sky: string, sea: string, sun: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><rect width='160' height='120' fill='${sky}'/><circle cx='118' cy='38' r='14' fill='${sun}'/><path d='M0 80 Q40 70 80 80 T160 80 V120 H0Z' fill='${sea}'/><path d='M58 78 L72 40 L74 78Z' fill='${sun}'/></svg>`
  )}`;
const ITEMS: MediaItem[] = [
  {
    id: 'm1',
    title: 'Dawn sail',
    kind: 'Illustration',
    src: art('#262626', '#121212', '#eaf2fb'),
    alt: 'A sail on dark water under a pale sun',
    credit: 'Layerwake fixture',
    license: 'CC0',
  },
  {
    id: 'm2',
    title: 'Noon calm',
    kind: 'Photo',
    src: art('#e6e6e6', '#bdbdbd', '#0a0a0a'),
    alt: 'A dark sail on a pale, calm sea',
    credit: 'Layerwake fixture',
    license: 'CC0',
  },
  {
    id: 'm3',
    title: 'Night watch',
    kind: 'Photo',
    src: art('#080808', '#1b1b1b', '#b8b8b8'),
    alt: 'A grey sail at night with a full moon',
    credit: 'Layerwake fixture',
    license: 'CC0',
  },
  {
    id: 'm4',
    title: 'Harbor',
    kind: 'Illustration',
    src: art('#f0f0f0', '#474747', '#262626'),
    alt: 'A sail against grey harbor water',
    credit: 'Layerwake fixture',
    license: 'CC0',
  },
];

export default function Demo() {
  const [value, setValue] = useState<MediaItem | null>(null);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 480, mx: 'auto' }}>
        <MediaLibraryBrowser
          items={ITEMS}
          slot='Cover image'
          value={value}
          onChange={setValue}
        />
      </Box>
    </LayerwakeMui>
  );
}
