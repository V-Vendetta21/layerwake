'use client';

import { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Profile {
  name: string;
  email: string;
  role: string;
  bio: string;
}

export interface ProfileEditorProps {
  /** The saved profile. Edits stay a draft until Save. */
  value: Profile;
  onSave: (profile: Profile) => void;
  bioLimit?: number;
}

export function validateProfile(p: Profile, bioLimit = 160) {
  const errors: Partial<Record<keyof Profile, string>> = {};
  if (!p.name.trim()) errors.name = 'Enter a name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()))
    errors.email = 'Enter an email address, such as ada@crew.example.';
  if (p.bio.length > bioLimit)
    errors.bio = `Keep the bio to ${bioLimit} characters.`;
  return errors;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

/**
 * Edit a profile as a draft. Save is offered only when something changed and
 * everything is valid; Revert returns every field to the saved values.
 */
export function ProfileEditor({
  value,
  onSave,
  bioLimit = 160,
}: ProfileEditorProps) {
  const [draft, setDraft] = useState(value);
  const [tried, setTried] = useState(false);
  const errors = validateProfile(draft, bioLimit);
  const valid = Object.keys(errors).length === 0;
  const dirty = (Object.keys(value) as (keyof Profile)[]).some(
    (k) => value[k] !== draft[k]
  );
  const field = (key: keyof Profile) => ({
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft({ ...draft, [key]: e.target.value }),
    error: (tried || draft[key] !== value[key]) && !!errors[key],
    helperText: ((tried || draft[key] !== value[key]) && errors[key]) || ' ',
  });

  return (
    <Box
      component='form'
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (valid && dirty)
          onSave({
            ...draft,
            name: draft.name.trim(),
            email: draft.email.trim(),
          });
      }}
      sx={{ display: 'grid', gap: 0.5 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Avatar sx={{ width: 56, height: 56, fontWeight: 700 }}>
          {initials(draft.name)}
        </Avatar>
        <Box>
          <Typography sx={{ fontWeight: 700 }}>
            {draft.name || 'Unnamed'}
          </Typography>
          <Typography variant='body2' color='text.secondary' role='status'>
            {dirty ? 'Unsaved changes' : 'All changes saved'}
          </Typography>
        </Box>
      </Box>
      <TextField label='Name' {...field('name')} autoComplete='off' />
      <TextField
        label='Email'
        type='email'
        {...field('email')}
        autoComplete='off'
      />
      <TextField label='Role' {...field('role')} />
      <TextField
        label='Bio'
        multiline
        minRows={2}
        {...field('bio')}
        helperText={
          errors.bio ?? `${bioLimit - draft.bio.length} characters left`
        }
      />
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Button
          onClick={() => {
            setDraft(value);
            setTried(false);
          }}
          disabled={!dirty}
        >
          Revert
        </Button>
        <Button type='submit' variant='contained' disabled={!dirty}>
          Save profile
        </Button>
      </Box>
    </Box>
  );
}
