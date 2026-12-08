'use client';

import { useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';

export interface Recipient {
  /** A contact id, or the address itself for typed entries. */
  id: string;
  name: string;
  email: string;
}

export interface RecipientEntryFieldProps {
  contacts: Recipient[];
  value: Recipient[];
  onChange: (value: Recipient[]) => void;
  label?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/**
 * Add people from contacts, or type any email address. Typed addresses are
 * checked before they become chips; Backspace removes the last chip and a
 * focused chip is removed with Delete or Backspace.
 */
export function RecipientEntryField({
  contacts,
  value,
  onChange,
  label = 'To',
}: RecipientEntryFieldProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const addTyped = (raw: string) => {
    const email = raw.trim().replace(/[,;]$/, '');
    if (!email) return;
    if (!EMAIL.test(email)) {
      setError(`“${email}” isn’t a valid email address.`);
      return;
    }
    if (value.some((r) => r.email.toLowerCase() === email.toLowerCase())) {
      setError(`${email} is already a recipient.`);
      setInput('');
      return;
    }
    const contact = contacts.find(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );
    onChange([...value, contact ?? { id: email, name: email, email }]);
    setInput('');
    setError(null);
  };

  return (
    <Autocomplete<Recipient | string, true, false, true>
      multiple
      freeSolo
      options={contacts.filter((c) => !value.some((v) => v.id === c.id))}
      value={value}
      inputValue={input}
      onInputChange={(_, next, reason) => {
        if (reason === 'reset') return;
        if (/[,;]$/.test(next)) addTyped(next);
        else {
          setInput(next);
          setError(null);
        }
      }}
      onChange={(_, next, reason) => {
        const typed = next.find((n): n is string => typeof n === 'string');
        if (typed !== undefined) return addTyped(typed);
        onChange(next as Recipient[]);
        if (reason === 'selectOption') setInput('');
      }}
      getOptionLabel={(o) =>
        typeof o === 'string' ? o : `${o.name} <${o.email}>`
      }
      filterOptions={(list, { inputValue }) =>
        list.filter((o) =>
          typeof o === 'string'
            ? false
            : `${o.name} ${o.email}`
                .toLowerCase()
                .includes(inputValue.toLowerCase())
        )
      }
      renderOption={(props, o) => {
        const { key, ...rest } = props;
        if (typeof o === 'string') return null;
        return (
          <li key={key} {...rest}>
            <Avatar sx={{ width: 28, height: 28, mr: 1.5, fontSize: 12 }}>
              {initials(o.name)}
            </Avatar>
            <Box>
              {o.name}
              <Box
                component='span'
                sx={{ display: 'block', color: 'text.secondary', fontSize: 12 }}
              >
                {o.email}
              </Box>
            </Box>
          </li>
        );
      }}
      renderValue={(selected, getItemProps) =>
        selected.map((r, index) => {
          const { key, ...itemProps } = getItemProps({ index });
          const person = r as Recipient;
          return (
            <Chip
              key={key}
              {...itemProps}
              avatar={<Avatar>{initials(person.name)}</Avatar>}
              label={person.name === person.email ? person.email : person.name}
              title={person.email}
            />
          );
        })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={!!error}
          helperText={
            error ?? 'Choose a contact or type an address, then Enter or comma.'
          }
          onBlur={() => addTyped(input)}
        />
      )}
    />
  );
}
