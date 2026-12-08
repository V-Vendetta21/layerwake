'use client';

import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

export interface MediaItem {
  id: string;
  title: string;
  kind: 'Photo' | 'Illustration';
  /** An image source: any URL, or an inline data URL. */
  src: string;
  alt: string;
  credit: string;
  license: string;
}

export interface MediaLibraryBrowserProps {
  items: MediaItem[];
  /** The name of the slot being filled, such as “Cover image”. */
  slot: string;
  value: MediaItem | null;
  onChange: (item: MediaItem | null) => void;
}

/**
 * Browse a media library by type, open an item to see its details and
 * license, then choose it for a named slot. The slot always shows what is
 * in it, with its alt text.
 */
export function MediaLibraryBrowser({
  items,
  slot,
  value,
  onChange,
}: MediaLibraryBrowserProps) {
  const [tab, setTab] = useState<'all' | MediaItem['kind']>('all');
  const [open, setOpen] = useState<MediaItem | null>(null);
  const titleId = useId();
  const shown = items.filter((i) => tab === 'all' || i.kind === tab);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          alignItems: 'center',
          p: 1.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
        role='status'
      >
        <Box
          sx={{
            width: 64,
            height: 44,
            borderRadius: 1,
            bgcolor: 'action.hover',
            overflow: 'hidden',
            flex: 'none',
          }}
        >
          {value ? (
            <img
              src={value.src}
              alt={value.alt}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : null}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant='caption' color='text.secondary'>
            {slot}
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {value ? value.title : 'Empty: choose an item below'}
          </Typography>
        </Box>
        {value ? (
          <Button size='small' onClick={() => onChange(null)}>
            Clear
          </Button>
        ) : null}
      </Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label='Media type'>
        <Tab value='all' label={`All (${items.length})`} />
        <Tab value='Photo' label='Photos' />
        <Tab value='Illustration' label='Illustrations' />
      </Tabs>
      <ImageList cols={3} gap={8} sx={{ m: 0 }}>
        {shown.map((item) => (
          <ImageListItem
            key={item.id}
            sx={{
              cursor: 'pointer',
              outline: value?.id === item.id ? '2px solid' : 'none',
              outlineColor: 'text.primary',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            <Box
              component='button'
              type='button'
              onClick={() => setOpen(item)}
              aria-label={`Inspect ${item.title}`}
              sx={{
                p: 0,
                border: 0,
                display: 'block',
                background: 'none',
                cursor: 'pointer',
              }}
            >
              <img
                src={item.src}
                alt=''
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </Box>
            <ImageListItemBar
              position='below'
              title={item.title}
              subtitle={item.kind}
              sx={{
                '.MuiImageListItemBar-title': { fontSize: 12 },
                '.MuiImageListItemBar-subtitle': { fontSize: 11 },
              }}
            />
          </ImageListItem>
        ))}
      </ImageList>
      <Dialog
        aria-labelledby={titleId}
        open={!!open}
        onClose={() => setOpen(null)}
        fullWidth
        maxWidth='xs'
      >
        {open ? (
          <>
            <DialogTitle id={titleId}>{open.title}</DialogTitle>
            <DialogContent sx={{ display: 'grid', gap: 1 }}>
              <img
                src={open.src}
                alt={open.alt}
                style={{ width: '100%', borderRadius: 8 }}
              />
              <Typography variant='body2'>Alt text: {open.alt}</Typography>
              <Typography variant='caption' color='text.secondary'>
                {open.credit} · {open.license}
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpen(null)}>Close</Button>
              <Button
                variant='contained'
                onClick={() => {
                  onChange(open);
                  setOpen(null);
                }}
              >
                Use as {slot.toLowerCase()}
              </Button>
            </DialogActions>
          </>
        ) : null}
      </Dialog>
    </Box>
  );
}
