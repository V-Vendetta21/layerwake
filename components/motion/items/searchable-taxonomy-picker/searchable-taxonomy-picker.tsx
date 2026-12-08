'use client';

import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { RichTreeView } from '@mui/x-tree-view/RichTreeView';

export interface Term {
  id: string;
  label: string;
  children?: Term[];
}

/** Terms whose label matches, kept with their ancestors; plus ids to expand. */
export function filterTerms(terms: Term[], query: string) {
  const q = query.trim().toLowerCase();
  const expand: string[] = [];
  const walk = (list: Term[]): Term[] =>
    list.flatMap((t) => {
      const kids = t.children ? walk(t.children) : [];
      const hit = t.label.toLowerCase().includes(q);
      if (!q || hit || kids.length) {
        if (q && kids.length) expand.push(t.id);
        // A matching folder keeps all of its terms; otherwise only matches.
        return [{ ...t, children: hit ? t.children : kids }];
      }
      return [];
    });
  return { terms: walk(terms), expand };
}

function flatten(terms: Term[], out = new Map<string, Term>()) {
  for (const t of terms) {
    out.set(t.id, t);
    if (t.children) flatten(t.children, out);
  }
  return out;
}

/**
 * Pick tags from a deep hierarchy. Searching narrows the tree to matches and
 * the folders that hold them, opened automatically; ticks survive the search.
 * Built on the free MUI X Tree View with checkbox selection.
 */
export function SearchableTaxonomyPicker({
  terms,
  value,
  onChange,
  label,
}: {
  terms: Term[];
  value: string[];
  onChange: (ids: string[]) => void;
  label: string;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>([]);
  const all = useMemo(() => flatten(terms), [terms]);
  const { terms: visible, expand } = useMemo(
    () => filterTerms(terms, query),
    [terms, query]
  );
  const visibleIds = useMemo(() => [...flatten(visible).keys()], [visible]);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        size='small'
        type='search'
        label={`Search ${label.toLowerCase()}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {visible.length ? (
        <RichTreeView
          aria-label={label}
          items={visible}
          multiSelect
          checkboxSelection
          expandedItems={query.trim() ? expand : open}
          onExpandedItemsChange={(_, ids) => !query.trim() && setOpen(ids)}
          selectedItems={value.filter((id) => visibleIds.includes(id))}
          onSelectedItemsChange={(_, ids) =>
            // Keep ticks that the search is hiding.
            onChange([
              ...value.filter((id) => !visibleIds.includes(id)),
              ...ids,
            ])
          }
          sx={{ maxHeight: 260, overflow: 'auto' }}
        />
      ) : (
        <Typography variant='body2'>
          No tags match “{query.trim()}”. Try a shorter word.
        </Typography>
      )}
      <Box role='status'>
        <Typography variant='body2' sx={{ fontWeight: 700, mb: 0.5 }}>
          {value.length ? `${value.length} selected` : 'Nothing selected'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {value.map((id) => (
            <Chip
              key={id}
              size='small'
              label={all.get(id)?.label ?? id}
              onDelete={() => onChange(value.filter((x) => x !== id))}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
