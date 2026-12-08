'use client';

import { useId } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

export interface UnsavedChangesDialogProps {
  open: boolean;
  /** What would be lost, in a few words. */
  summary: string;
  onSave: () => void;
  onDiscard: () => void;
  /** Return to editing with the draft untouched. */
  onKeepEditing: () => void;
}

/**
 * Asked before leaving a panel with unsaved edits: save, discard or keep
 * editing. Keep editing is the default (Escape, clicking outside, and the
 * initially focused button), so nothing is lost by accident.
 */
export function UnsavedChangesDialog({
  open,
  summary,
  onSave,
  onDiscard,
  onKeepEditing,
}: UnsavedChangesDialogProps) {
  const titleId = useId();
  return (
    <Dialog
      open={open}
      onClose={onKeepEditing}
      aria-labelledby={titleId}
      maxWidth='xs'
      fullWidth
    >
      <DialogTitle id={titleId}>Save changes before leaving?</DialogTitle>
      <DialogContent>
        <Alert severity='warning'>{summary}</Alert>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onDiscard}>Discard changes</Button>
        <Button autoFocus onClick={onKeepEditing}>
          Keep editing
        </Button>
        <Button variant='contained' onClick={onSave}>
          Save and leave
        </Button>
      </DialogActions>
    </Dialog>
  );
}
