'use client';

import { useState } from 'react';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';

export interface LabelOption {
  id: string;
  name: string;
}

type Choice = LabelOption | { create: string };

export interface CreateOrSelectFieldProps {
  options: LabelOption[];
  value: LabelOption | null;
  onChange: (label: LabelOption | null) => void;
  /** Called with a trimmed, unique name. Return the stored label. */
  onCreate: (name: string) => LabelOption;
  label?: string;
}

const filter = createFilterOptions<Choice>();
const nameOf = (c: Choice) => ('create' in c ? c.create : c.name);
const normalise = (s: string) => s.trim().replace(/\s+/g, ' ');

/**
 * Pick an existing label, or confirm a new one in a dialog. Names are
 * trimmed, and a name that matches an existing label (ignoring case) selects
 * that label instead of creating a duplicate.
 */
export function CreateOrSelectField({
  options,
  value,
  onChange,
  onCreate,
  label = 'Label',
}: CreateOrSelectFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const existing = (name: string) =>
    options.find((o) => o.name.toLowerCase() === normalise(name).toLowerCase());
  const draftName = normalise(draft ?? '');
  const duplicate = draft !== null ? existing(draftName) : undefined;

  const confirm = () => {
    if (!draftName || duplicate) return;
    onChange(onCreate(draftName));
    setDraft(null);
  };

  return (
    <>
      <Autocomplete<Choice>
        options={options}
        value={value}
        onChange={(_, next) => {
          if (next && 'create' in next) {
            const match = existing(next.create);
            if (match) onChange(match);
            else setDraft(next.create);
          } else onChange(next);
        }}
        filterOptions={(list, params) => {
          const found = filter(list, params);
          const typed = normalise(params.inputValue);
          if (typed && !existing(typed)) found.push({ create: typed });
          return found;
        }}
        getOptionLabel={nameOf}
        isOptionEqualToValue={(a, b) => nameOf(a) === nameOf(b)}
        renderOption={(props, option) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              {'create' in option ? `Create “${option.create}”…` : option.name}
            </li>
          );
        }}
        renderInput={(params) => <TextField {...params} label={label} />}
      />
      <Dialog
        open={draft !== null}
        onClose={() => setDraft(null)}
        aria-labelledby='create-label-title'
      >
        <DialogTitle id='create-label-title'>Create a new label</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin='dense'
            label='Label name'
            value={draft ?? ''}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && confirm()}
            error={!draftName || !!duplicate}
            helperText={
              !draftName
                ? 'Enter a name.'
                : duplicate
                  ? `“${duplicate.name}” already exists. Choose it from the list instead.`
                  : `Will be saved as “${draftName}”.`
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDraft(null)}>Cancel</Button>
          <Button
            variant='contained'
            onClick={confirm}
            disabled={!draftName || !!duplicate}
          >
            Create label
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
