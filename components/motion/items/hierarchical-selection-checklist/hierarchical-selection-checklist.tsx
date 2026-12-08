'use client';

import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';

export interface ChecklistGroup {
  id: string;
  label: string;
  items: { id: string; label: string }[];
}

export interface HierarchicalSelectionChecklistProps {
  groups: ChecklistGroup[];
  /** Selected item ids. Groups are derived from their items. */
  value: string[];
  onChange: (value: string[]) => void;
}

/**
 * Groups of checkboxes. A group is checked when all its items are, and
 * shows a mixed state when only some are. Checking a group selects all of
 * its items; unchecking clears them.
 */
export function HierarchicalSelectionChecklist({
  groups,
  value,
  onChange,
}: HierarchicalSelectionChecklistProps) {
  const [open, setOpen] = useState<string[]>(groups.map((g) => g.id));
  const uid = useId();
  const selected = new Set(value);
  const toggle = (ids: string[], on: boolean) =>
    onChange(
      on
        ? [...new Set([...value, ...ids])]
        : value.filter((id) => !ids.includes(id))
    );

  return (
    <List dense disablePadding>
      {groups.map((group) => {
        const ids = group.items.map((i) => i.id);
        const count = ids.filter((id) => selected.has(id)).length;
        const all = count === ids.length;
        const some = count > 0 && !all;
        const expanded = open.includes(group.id);
        const regionId = `${uid}-group-${group.id}`;
        return (
          <Box key={group.id} component='li' sx={{ listStyle: 'none' }}>
            <ListItem
              disablePadding
              secondaryAction={
                <IconButton
                  edge='end'
                  aria-expanded={expanded}
                  aria-controls={regionId}
                  aria-label={`${expanded ? 'Collapse' : 'Expand'} ${group.label}`}
                  onClick={() =>
                    setOpen((o) =>
                      expanded
                        ? o.filter((id) => id !== group.id)
                        : [...o, group.id]
                    )
                  }
                >
                  {expanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              }
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Checkbox
                  edge='start'
                  checked={all}
                  indeterminate={some}
                  onChange={(e) => toggle(ids, e.target.checked)}
                  slotProps={{
                    input: {
                      'aria-label': `${group.label}, ${count} of ${ids.length} selected`,
                    },
                  }}
                />
              </ListItemIcon>
              <ListItemText
                primary={group.label}
                secondary={`${count} of ${ids.length}`}
                slotProps={{ primary: { sx: { fontWeight: 700 } } }}
              />
            </ListItem>
            <Collapse in={expanded} id={regionId} unmountOnExit={false}>
              <List dense disablePadding sx={{ pl: 4 }}>
                {group.items.map((item) => (
                  <ListItem key={item.id} disablePadding>
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <Checkbox
                        edge='start'
                        checked={selected.has(item.id)}
                        onChange={(e) => toggle([item.id], e.target.checked)}
                        slotProps={{
                          input: {
                            'aria-labelledby': `${uid}-item-${item.id}`,
                          },
                        }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      id={`${uid}-item-${item.id}`}
                      primary={item.label}
                    />
                  </ListItem>
                ))}
              </List>
            </Collapse>
          </Box>
        );
      })}
    </List>
  );
}

/** A readable summary of what is selected, for display beside the list. */
export function SelectionSummary({
  groups,
  value,
}: {
  groups: ChecklistGroup[];
  value: string[];
}) {
  const labels = groups
    .flatMap((g) => g.items)
    .filter((i) => value.includes(i.id))
    .map((i) => i.label);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <Typography role='status' variant='body2'>
      <strong>
        {labels.length} of {total} selected
      </strong>
      {labels.length ? `: ${labels.join(', ')}` : ''}
    </Typography>
  );
}
