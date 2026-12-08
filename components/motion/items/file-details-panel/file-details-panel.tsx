'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import Close from '@mui/icons-material/Close';

export interface FileRecord {
  id: string;
  name: string;
  details: [string, string][];
  tags: string[];
  activity: { when: string; what: string }[];
}

/**
 * A file list with a details drawer. The drawer keeps the selected file and
 * remembers whether you were on Details or Activity when you pick another
 * file; closing it returns focus to the file you opened.
 */
export function FileDetailsPanel({ files }: { files: FileRecord[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<'details' | 'activity'>('details');
  const file = files.find((f) => f.id === openId);

  return (
    <Box>
      <List aria-label='Files'>
        {files.map((f) => (
          <ListItem key={f.id} disablePadding>
            <ListItemButton
              selected={f.id === openId}
              onClick={() => setOpenId(f.id)}
              aria-haspopup='dialog'
            >
              <ListItemText
                primary={f.name}
                secondary={f.details[0]?.join(': ')}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Drawer
        anchor='right'
        open={!!file}
        onClose={() => setOpenId(null)}
        slotProps={{
          paper: {
            sx: { width: 'min(320px, 85%)' },
            role: 'dialog',
            'aria-label': file ? `${file.name} details` : undefined,
          } as object,
        }}
      >
        {file ? (
          <Box sx={{ p: 2, display: 'grid', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                sx={{ fontWeight: 700, flex: 1, overflowWrap: 'anywhere' }}
              >
                {file.name}
              </Typography>
              <IconButton
                aria-label='Close details'
                onClick={() => setOpenId(null)}
              >
                <Close fontSize='small' />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {file.tags.map((t) => (
                <Chip key={t} size='small' label={t} />
              ))}
            </Box>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              aria-label='File panels'
            >
              <Tab value='details' label='Details' />
              <Tab value='activity' label='Activity' />
            </Tabs>
            {tab === 'details' ? (
              <Box
                component='dl'
                sx={{
                  m: 0,
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr',
                  columnGap: 2,
                  rowGap: 0.75,
                  fontSize: 13,
                }}
              >
                {file.details.map(([k, v]) => (
                  <Box key={k} sx={{ display: 'contents' }}>
                    <Box component='dt' sx={{ color: 'text.secondary' }}>
                      {k}
                    </Box>
                    <Box component='dd' sx={{ m: 0 }}>
                      {v}
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : (
              <List dense disablePadding aria-label='Activity'>
                {file.activity.map((a) => (
                  <ListItem key={a.when + a.what} disableGutters>
                    <ListItemText primary={a.what} secondary={a.when} />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        ) : null}
      </Drawer>
    </Box>
  );
}
