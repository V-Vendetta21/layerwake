import { useState } from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  FacetedFilterPanel,
  matchesFacets,
  type Facet,
  type FacetSelection,
} from './faceted-filter-panel';

const FACETS: Facet[] = [
  { id: 'rig', label: 'Rig' },
  { id: 'port', label: 'Home port' },
];
const BOATS = [
  { name: 'Cormorant', rig: 'Sloop', port: 'Gull Point' },
  { name: 'Gull Point', rig: 'Ketch', port: 'Harbor' },
  { name: 'Halyard', rig: 'Cutter', port: 'Gull Point' },
  { name: 'Kestrel', rig: 'Sloop', port: 'Harbor' },
  { name: 'Corsair', rig: 'Yawl', port: 'Northbay' },
  { name: 'Tern', rig: 'Sloop', port: 'Northbay' },
];

export default function Demo() {
  const [selection, setSelection] = useState<FacetSelection>({
    rig: ['Sloop'],
  });
  const shown = BOATS.filter((b) => matchesFacets(b, selection));
  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 620,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <FacetedFilterPanel
          items={BOATS}
          facets={FACETS}
          value={selection}
          onChange={setSelection}
        />
        <Box>
          <Typography role='status' sx={{ fontWeight: 700 }}>
            {shown.length} boat{shown.length === 1 ? '' : 's'}
          </Typography>
          <List dense>
            {shown.map((b) => (
              <ListItem key={b.name} disableGutters>
                <ListItemText
                  primary={b.name}
                  secondary={`${b.rig} · ${b.port}`}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
    </LayerwakeMui>
  );
}
