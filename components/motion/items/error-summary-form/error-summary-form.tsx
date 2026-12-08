'use client';

import { useId, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';

export interface SummaryField {
  id: string;
  label: string;
  type?: string;
  /** Returns a message when the value is invalid. */
  validate: (value: string) => string | null;
}

export interface ErrorSummaryFormProps {
  fields: SummaryField[];
  onSubmit: (values: Record<string, string>) => void;
  submitLabel?: string;
}

/**
 * On submit, every problem is listed at the top. Each item links to its
 * field and moves focus there, and the summary itself takes focus so the
 * list is read out first.
 */
export function ErrorSummaryForm({
  fields,
  onSubmit,
  submitLabel = 'Submit',
}: ErrorSummaryFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.id, '']))
  );
  const [shown, setShown] = useState<
    { id: string; label: string; message: string }[]
  >([]);
  const [tried, setTried] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const errorFor = (f: SummaryField) => f.validate(values[f.id] ?? '');

  const submit = () => {
    setTried(true);
    const problems = fields.flatMap((f) => {
      const message = errorFor(f);
      return message ? [{ id: f.id, label: f.label, message }] : [];
    });
    setShown(problems);
    if (problems.length) requestAnimationFrame(() => summary.current?.focus());
    else onSubmit(values);
  };

  return (
    <Box
      component='form'
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      sx={{ display: 'grid', gap: 1 }}
    >
      {shown.length ? (
        <Alert
          severity='error'
          ref={summary}
          tabIndex={-1}
          aria-labelledby={titleId}
          sx={{ mb: 1 }}
        >
          <AlertTitle id={titleId}>
            Fix {shown.length} problem{shown.length === 1 ? '' : 's'} to
            continue
          </AlertTitle>
          <Box component='ul' sx={{ m: 0, pl: 2.5 }}>
            {shown.map((p) => (
              <li key={p.id}>
                <Link
                  href={`#${p.id}`}
                  color='inherit'
                  onClick={(e) => {
                    e.preventDefault();
                    inputs.current.get(p.id)?.focus();
                  }}
                >
                  {p.label}: {p.message}
                </Link>
              </li>
            ))}
          </Box>
        </Alert>
      ) : null}
      {fields.map((f) => {
        const message = tried ? errorFor(f) : null;
        return (
          <TextField
            key={f.id}
            id={f.id}
            label={f.label}
            type={f.type}
            value={values[f.id]}
            onChange={(e) => setValues({ ...values, [f.id]: e.target.value })}
            inputRef={(el: HTMLInputElement | null) => {
              if (el) inputs.current.set(f.id, el);
            }}
            error={!!message}
            helperText={message ?? ' '}
          />
        );
      })}
      <Box>
        <Button type='submit' variant='contained'>
          {submitLabel}
        </Button>
      </Box>
    </Box>
  );
}
