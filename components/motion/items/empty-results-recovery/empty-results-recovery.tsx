'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export interface EmptyResultsRecoveryProps {
  /** Items before any search or filter. */
  total: number;
  /** Items after search and filters. */
  shown: number;
  query: string;
  filtersActive: boolean;
  onClearSearch: () => void;
  onClearFilters: () => void;
  onCreate: () => void;
  itemName: string;
}

/**
 * The right empty state for the situation. An empty collection invites you
 * to create the first item; no matches explain why and offer to clear only
 * what's hiding the results.
 */
export function EmptyResultsRecovery(props: EmptyResultsRecoveryProps) {
  const {
    total,
    shown,
    query,
    filtersActive,
    onClearSearch,
    onClearFilters,
    onCreate,
    itemName,
  } = props;
  if (shown > 0) return null;
  const empty = total === 0;
  return (
    <Paper
      variant='outlined'
      role='status'
      sx={{ p: 3, textAlign: 'center', borderStyle: 'dashed' }}
    >
      <Typography sx={{ fontWeight: 700 }}>
        {empty ? `No ${itemName}s yet` : `No ${itemName}s match`}
      </Typography>
      <Typography
        variant='body2'
        color='text.secondary'
        sx={{ mt: 0.5, mb: 2 }}
      >
        {empty
          ? `Add your first ${itemName} to get started.`
          : `${total} ${itemName}${total === 1 ? '' : 's'} exist, but none match${query ? ` “${query}”` : ''}${filtersActive ? ' with the current filters' : ''}.`}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}
      >
        {empty ? (
          <Button variant='contained' onClick={onCreate}>
            Add a {itemName}
          </Button>
        ) : (
          <>
            {query ? (
              <Button onClick={onClearSearch}>Clear search</Button>
            ) : null}
            {filtersActive ? (
              <Button onClick={onClearFilters}>Clear filters</Button>
            ) : null}
          </>
        )}
      </Box>
    </Paper>
  );
}
