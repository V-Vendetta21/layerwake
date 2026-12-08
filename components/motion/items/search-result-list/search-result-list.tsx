'use client';

import { Fragment, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Pagination from '@mui/material/Pagination';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Doc {
  id: string;
  title: string;
  type: string;
  body: string;
}

/** The sentence around the first match, with the match marked. */
export function excerpt(body: string, query: string, radius = 48) {
  const i = body.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i < 0)
    return {
      before: body.slice(0, radius * 2),
      match: '',
      after: body.length > radius * 2 ? '…' : '',
    };
  const start = Math.max(0, i - radius);
  return {
    before: (start > 0 ? '…' : '') + body.slice(start, i),
    match: body.slice(i, i + query.length),
    after:
      body.slice(i + query.length, i + query.length + radius) +
      (i + query.length + radius < body.length ? '…' : ''),
  };
}

/**
 * Search results with matching excerpts, a type filter and pagination.
 * Changing the search or the filter goes back to page 1.
 */
export function SearchResultList({
  docs,
  types,
  perPage = 3,
}: {
  docs: Doc[];
  types: string[];
  perPage?: number;
}) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const q = query.trim();
  const matches = docs.filter(
    (d) =>
      (!type || d.type === type) &&
      (!q || `${d.title} ${d.body}`.toLowerCase().includes(q.toLowerCase()))
  );
  const pages = Math.max(1, Math.ceil(matches.length / perPage));
  const current = Math.min(page, pages);
  const shown = matches.slice((current - 1) * perPage, current * perPage);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        label='Search the logbook'
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPage(1);
        }}
      />
      <Box
        role='group'
        aria-label='Result type'
        sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}
      >
        {[null, ...types].map((t) => (
          <Chip
            key={t ?? 'all'}
            label={t ?? 'All types'}
            variant={type === t ? 'filled' : 'outlined'}
            aria-pressed={type === t}
            onClick={() => {
              setType(t);
              setPage(1);
            }}
          />
        ))}
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {matches.length
          ? `${matches.length} result${matches.length === 1 ? '' : 's'}${q ? ` for “${q}”` : ''}, page ${current} of ${pages}`
          : `No results${q ? ` for “${q}”` : ''}`}
      </Typography>
      <List disablePadding aria-label='Results'>
        {shown.map((d) => {
          const e = excerpt(d.body, q);
          return (
            <ListItem key={d.id} divider alignItems='flex-start' disableGutters>
              <ListItemText
                primary={
                  <>
                    {d.title}{' '}
                    <Chip
                      component='span'
                      size='small'
                      label={d.type}
                      variant='outlined'
                      sx={{ ml: 0.5 }}
                    />
                  </>
                }
                secondary={
                  <Fragment>
                    {e.before}
                    {e.match ? (
                      <Box
                        component='mark'
                        sx={{
                          bgcolor: 'primary.main',
                          color: 'primary.contrastText',
                          px: 0.25,
                          borderRadius: 0.5,
                        }}
                      >
                        {e.match}
                      </Box>
                    ) : null}
                    {e.after}
                  </Fragment>
                }
              />
            </ListItem>
          );
        })}
      </List>
      {pages > 1 ? (
        <Pagination
          count={pages}
          page={current}
          onChange={(_, p) => setPage(p)}
          sx={{ justifySelf: 'center' }}
        />
      ) : null}
    </Box>
  );
}
