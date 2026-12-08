'use client';

import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { RichTreeView } from '@mui/x-tree-view/RichTreeView';

export interface Resource {
  id: string;
  label: string;
  /** Folders have children; files have a kind and size. */
  children?: Resource[];
  kind?: string;
  size?: string;
  updated?: string;
}

function index(
  items: Resource[],
  parents: Resource[] = [],
  out = new Map<string, Resource[]>()
) {
  for (const item of items) {
    out.set(item.id, [...parents, item]);
    if (item.children) index(item.children, [...parents, item], out);
  }
  return out;
}

/**
 * Browse a folder hierarchy with the free MUI X Tree View: arrow keys move,
 * Right and Left open and close folders, typing jumps to a name. The chosen
 * item's path and details are shown beside the tree.
 */
export function ResourceTreeBrowser({
  items,
  label,
}: {
  items: Resource[];
  label: string;
}) {
  const paths = useMemo(() => index(items), [items]);
  const folders = useMemo(
    () =>
      [...paths.values()]
        .filter((p) => p[p.length - 1].children)
        .map((p) => p[p.length - 1].id),
    [paths]
  );
  const [expanded, setExpanded] = useState<string[]>(
    [items[0]?.id].filter(Boolean)
  );
  const [selected, setSelected] = useState<string | null>(null);
  const path = selected ? paths.get(selected) : undefined;
  const item = path?.[path.length - 1];
  const files = (r: Resource): number =>
    r.children ? r.children.reduce((n, c) => n + files(c), 0) : 1;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: 'minmax(0, 1fr) minmax(0, 1fr)',
        },
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <Button size='small' onClick={() => setExpanded(folders)}>
            Expand all
          </Button>
          <Button size='small' onClick={() => setExpanded([])}>
            Collapse all
          </Button>
        </Box>
        <RichTreeView
          aria-label={label}
          items={items}
          expandedItems={expanded}
          onExpandedItemsChange={(_, ids) => setExpanded(ids)}
          selectedItems={selected}
          onSelectedItemsChange={(_, id) => setSelected(id)}
          sx={{ maxHeight: 300, overflow: 'auto' }}
        />
      </Box>
      <Box
        role='status'
        sx={{
          minWidth: 0,
          p: 1.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        {item && path ? (
          <>
            <Breadcrumbs aria-label='Path' sx={{ fontSize: 13, mb: 1 }}>
              {path.map((p) => (
                <Typography
                  key={p.id}
                  variant='body2'
                  color={p === item ? 'text.primary' : 'text.secondary'}
                >
                  {p.label}
                </Typography>
              ))}
            </Breadcrumbs>
            <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
              {item.label}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {item.children
                ? `Folder · ${files(item)} file${files(item) === 1 ? '' : 's'}`
                : `${item.kind}, ${item.size} · updated ${item.updated}`}
            </Typography>
          </>
        ) : (
          <Typography variant='body2' color='text.secondary'>
            Choose a folder or file to see its details.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
