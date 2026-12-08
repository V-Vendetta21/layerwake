'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';

export interface Preset<F> {
  id: string;
  name: string;
  filters: F;
}

export interface SavedSearchPresetsProps<F> {
  presets: Preset<F>[];
  onPresetsChange: (presets: Preset<F>[]) => void;
  /** The filters currently on screen, saved by "Save current search". */
  current: F;
  /** Apply a preset's filters. */
  onApply: (preset: Preset<F>) => void;
  activeId: string | null;
}

/**
 * Save the current search under a name, switch between saved searches, and
 * rename or remove them. Names must be unique (ignoring case).
 */
export function SavedSearchPresets<F>({
  presets,
  onPresetsChange,
  current,
  onApply,
  activeId,
}: SavedSearchPresetsProps<F>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [dialog, setDialog] = useState<
    | { mode: 'save' }
    | { mode: 'rename'; id: string }
    | { mode: 'manage' }
    | null
  >(null);
  const [name, setName] = useState('');
  const active = presets.find((p) => p.id === activeId);
  const trimmed = name.trim();
  const clash = presets.find(
    (p) =>
      p.name.toLowerCase() === trimmed.toLowerCase() &&
      !(dialog?.mode === 'rename' && p.id === dialog.id)
  );
  const nameError = !trimmed
    ? 'Enter a name.'
    : clash
      ? `“${clash.name}” already exists.`
      : null;

  const submit = () => {
    if (nameError || !dialog) return;
    if (dialog.mode === 'save') {
      const preset = {
        id: `preset-${Date.now().toString(36)}`,
        name: trimmed,
        filters: current,
      };
      onPresetsChange([...presets, preset]);
      onApply(preset);
      setDialog(null);
    } else if (dialog.mode === 'rename') {
      onPresetsChange(
        presets.map((p) => (p.id === dialog.id ? { ...p, name: trimmed } : p))
      );
      setDialog({ mode: 'manage' });
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Button
        variant='outlined'
        endIcon={<ExpandMore />}
        aria-haspopup='menu'
        aria-expanded={!!anchor}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        {active ? `Saved: ${active.name}` : 'Saved searches'}
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {presets.length === 0 ? (
          <MenuItem disabled>No saved searches yet</MenuItem>
        ) : null}
        {presets.map((p) => (
          <MenuItem
            key={p.id}
            selected={p.id === activeId}
            onClick={() => {
              onApply(p);
              setAnchor(null);
            }}
          >
            {p.name}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            setDialog({ mode: 'manage' });
          }}
        >
          Manage saved searches…
        </MenuItem>
      </Menu>
      <Button
        onClick={() => {
          setName('');
          setDialog({ mode: 'save' });
        }}
      >
        Save current search
      </Button>

      <Dialog
        open={dialog?.mode === 'save' || dialog?.mode === 'rename'}
        onClose={() =>
          setDialog(dialog?.mode === 'rename' ? { mode: 'manage' } : null)
        }
        fullWidth
        maxWidth='xs'
      >
        <DialogTitle>
          {dialog?.mode === 'rename'
            ? 'Rename saved search'
            : 'Save this search'}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin='dense'
            label='Name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            error={!!name && !!nameError}
            helperText={name ? (nameError ?? ' ') : ' '}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              setDialog(dialog?.mode === 'rename' ? { mode: 'manage' } : null)
            }
          >
            Cancel
          </Button>
          <Button variant='contained' onClick={submit} disabled={!!nameError}>
            {dialog?.mode === 'rename' ? 'Rename' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={dialog?.mode === 'manage'}
        onClose={() => setDialog(null)}
        fullWidth
        maxWidth='xs'
      >
        <DialogTitle>Saved searches</DialogTitle>
        <DialogContent>
          {presets.length === 0 ? 'Nothing saved.' : null}
          <List dense>
            {presets.map((p) => (
              <ListItem
                key={p.id}
                secondaryAction={
                  <>
                    <IconButton
                      aria-label={`Rename ${p.name}`}
                      onClick={() => {
                        setName(p.name);
                        setDialog({ mode: 'rename', id: p.id });
                      }}
                    >
                      <EditOutlined fontSize='small' />
                    </IconButton>
                    <IconButton
                      aria-label={`Remove ${p.name}`}
                      onClick={() =>
                        onPresetsChange(presets.filter((x) => x.id !== p.id))
                      }
                    >
                      <DeleteOutline fontSize='small' />
                    </IconButton>
                  </>
                }
              >
                <ListItemText primary={p.name} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)}>Done</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
