'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutlined';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export const DEFAULT_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: 'At least 12 characters',
    test: (v) => v.length >= 12,
  },
  { id: 'upper', label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'A lowercase letter', test: (v) => /[a-z]/.test(v) },
  { id: 'digit', label: 'A number', test: (v) => /\d/.test(v) },
  {
    id: 'space',
    label: 'No spaces',
    test: (v) => v.length > 0 && !/\s/.test(v),
  },
];

export interface PasswordRequirementsFieldProps {
  value: string;
  onChange: (value: string) => void;
  rules?: PasswordRule[];
  label?: string;
}

/**
 * A password field with a show/hide toggle and a live checklist. Toggling
 * keeps focus in the field and the cursor where it was.
 */
export function PasswordRequirementsField({
  value,
  onChange,
  rules = DEFAULT_RULES,
  label = 'New password',
}: PasswordRequirementsFieldProps) {
  const [visible, setVisible] = useState(false);
  const summaryId = useId();
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<[number, number] | null>(null);
  const met = rules.filter((r) => r.test(value)).length;

  // Switching type resets the selection, and Chromium does it again a moment
  // later, after this effect. Put it back now and on the next frame.
  useLayoutEffect(() => {
    const el = input.current;
    const saved = caret.current;
    caret.current = null;
    if (!el || !saved) return;
    const restore = () => {
      el.focus();
      el.setSelectionRange(...saved);
    };
    restore();
    const frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  const toggle = () => {
    const el = input.current;
    caret.current = el
      ? [el.selectionStart ?? value.length, el.selectionEnd ?? value.length]
      : null;
    setVisible((v) => !v);
  };

  return (
    <Box>
      <TextField
        fullWidth
        label={label}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputRef={input}
        autoComplete='new-password'
        slotProps={{
          htmlInput: { 'aria-describedby': summaryId },
          input: {
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  aria-pressed={visible}
                  // Keep focus in the field while toggling.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={toggle}
                  edge='end'
                >
                  {visible ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <Typography
        id={summaryId}
        role='status'
        variant='body2'
        sx={{ mt: 1.5, fontWeight: 600 }}
      >
        {met} of {rules.length} requirements met
      </Typography>
      <List dense disablePadding>
        {rules.map((rule) => {
          const ok = rule.test(value);
          return (
            <ListItem
              key={rule.id}
              disableGutters
              sx={{ color: ok ? 'text.primary' : 'text.secondary' }}
            >
              <ListItemIcon sx={{ minWidth: 30, color: 'inherit' }}>
                {ok ? (
                  <CheckCircleOutline fontSize='small' />
                ) : (
                  <RadioButtonUnchecked fontSize='small' />
                )}
              </ListItemIcon>
              <ListItemText
                primary={rule.label}
                secondary={ok ? 'Met' : 'Not met yet'}
                slotProps={{ secondary: { sx: { fontSize: 12 } } }}
              />
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}
