import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { LinkPreviewInput, type LinkPreview } from './link-preview-input';

// Local fixtures: nothing is fetched from the network.
const PAGES: Record<string, LinkPreview> = {
  'harbor.example': {
    site: 'harbor.example',
    title: 'Tide tables for the outer harbor',
    description: 'High and low water times for the next 30 days.',
  },
  'charts.example': {
    site: 'charts.example',
    title: 'Coastal chart 2C',
    description: 'Soundings, buoys and the approach to Gull Point.',
  },
};

const fetchPreview = (url: URL) =>
  new Promise<LinkPreview | null>((resolve) =>
    window.setTimeout(() => resolve(PAGES[url.hostname] ?? null), 500)
  );

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 440, mx: 'auto', display: 'grid', gap: 1 }}>
        <LinkPreviewInput fetchPreview={fetchPreview} label='Link to share' />
        <Typography variant='caption' color='text.secondary'>
          Try harbor.example or charts.example for a preview; any other site has
          none.
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
