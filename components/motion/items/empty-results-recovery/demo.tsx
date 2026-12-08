import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { LayerwakeMui } from '../../shared/mui-theme';
import { EmptyResultsRecovery } from './empty-results-recovery';

export default function Demo() {
  const [items, setItems] = useState([
    'Spare impeller',
    'Jib sheet',
    'Chart 2C',
  ]);
  const [query, setQuery] = useState('chain');
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const shown = items.filter(
    (i) =>
      i.toLowerCase().includes(query.toLowerCase()) &&
      (!onlyUrgent || i === 'Spare impeller')
  );
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <TextField
            size='small'
            label='Search kit'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ flex: 1 }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={onlyUrgent}
                onChange={(e) => setOnlyUrgent(e.target.checked)}
              />
            }
            label='Urgent only'
          />
        </Box>
        <Button
          size='small'
          onClick={() => setItems([])}
          disabled={!items.length}
          sx={{ justifySelf: 'start' }}
        >
          Empty the list (to test)
        </Button>
        <List dense>
          {shown.map((i) => (
            <ListItem key={i}>{i}</ListItem>
          ))}
        </List>
        <EmptyResultsRecovery
          itemName='kit item'
          total={items.length}
          shown={shown.length}
          query={query}
          filtersActive={onlyUrgent}
          onClearSearch={() => setQuery('')}
          onClearFilters={() => setOnlyUrgent(false)}
          onCreate={() => {
            setItems(['Spare impeller']);
            setQuery('');
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
