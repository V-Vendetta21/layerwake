'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import ExpandMore from '@mui/icons-material/ExpandMore';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';

export interface Node {
  id: string;
  name: string;
  children?: Node[];
}

function pathTo(root: Node, id: string): Node[] | null {
  if (root.id === id) return [root];
  for (const c of root.children ?? []) {
    const p = pathTo(c, id);
    if (p) return [root, ...p];
  }
  return null;
}

/**
 * Breadcrumbs for a folder tree. Each crumb opens its folder; the arrow
 * beside a crumb lists that level’s sibling folders so you can jump across.
 * The contents list always matches the last crumb.
 */
export function ResourceBreadcrumbNavigator({
  root,
  initial,
}: {
  root: Node;
  initial: string;
}) {
  const [current, setCurrent] = useState(initial);
  const [menu, setMenu] = useState<{
    anchor: HTMLElement;
    parent: Node;
  } | null>(null);
  const path = pathTo(root, current) ?? [root];
  const folder = path[path.length - 1];

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Breadcrumbs aria-label='Folder path' itemsAfterCollapse={2} maxItems={5}>
        {path.map((node, i) => {
          const parent = path[i - 1];
          const siblings = parent?.children?.filter((c) => c.children) ?? [];
          const last = i === path.length - 1;
          return (
            <Box key={node.id} sx={{ display: 'flex', alignItems: 'center' }}>
              {last ? (
                <Typography
                  aria-current='page'
                  sx={{ fontWeight: 700, px: 0.5 }}
                >
                  {node.name}
                </Typography>
              ) : (
                <Button
                  size='small'
                  color='inherit'
                  onClick={() => setCurrent(node.id)}
                  sx={{ minWidth: 0 }}
                >
                  {node.name}
                </Button>
              )}
              {siblings.length > 1 ? (
                <Button
                  size='small'
                  color='inherit'
                  aria-label={`Folders next to ${node.name}`}
                  aria-haspopup='menu'
                  onClick={(e) => setMenu({ anchor: e.currentTarget, parent })}
                  sx={{ minWidth: 0, px: 0.25 }}
                >
                  <ExpandMore fontSize='small' />
                </Button>
              ) : null}
            </Box>
          );
        })}
      </Breadcrumbs>
      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
        {menu?.parent.children
          ?.filter((c) => c.children)
          .map((c) => (
            <MenuItem
              key={c.id}
              selected={path.some((p) => p.id === c.id)}
              onClick={() => {
                setCurrent(c.id);
                setMenu(null);
              }}
            >
              {c.name}
            </MenuItem>
          ))}
      </Menu>
      <List
        dense
        aria-label={`Contents of ${folder.name}`}
        sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
      >
        {(folder.children ?? []).map((c) => (
          <ListItemButton
            key={c.id}
            disabled={!c.children}
            onClick={() => c.children && setCurrent(c.id)}
          >
            <ListItemIcon sx={{ minWidth: 34 }}>
              {c.children ? (
                <FolderOutlined fontSize='small' />
              ) : (
                <InsertDriveFileOutlined fontSize='small' />
              )}
            </ListItemIcon>
            <ListItemText
              primary={c.name}
              secondary={c.children ? `${c.children.length} items` : undefined}
            />
          </ListItemButton>
        ))}
        {!folder.children?.length ? (
          <Typography variant='body2' color='text.secondary' sx={{ p: 2 }}>
            This folder is empty.
          </Typography>
        ) : null}
      </List>
    </Box>
  );
}
