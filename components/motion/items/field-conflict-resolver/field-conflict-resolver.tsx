'use client';

import { useId, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

export type Side = 'mine' | 'theirs';

export interface ConflictField {
  id: string;
  label: string;
}

/**
 * When your edit and a newer saved copy disagree, choose per field which
 * value to keep. Fields that agree need no choice; the merged record is
 * shown before you save it.
 *
 * A Layerwake original, composed from MUI Table and Radio.
 */
export function FieldConflictResolver<T extends Record<string, string>>({
  fields,
  mine,
  theirs,
  theirAuthor,
  onResolve,
}: {
  fields: ConflictField[];
  mine: T;
  theirs: T;
  theirAuthor: string;
  onResolve: (merged: T) => void;
}) {
  const conflicts = fields.filter((f) => mine[f.id] !== theirs[f.id]);
  const [choice, setChoice] = useState<Record<string, Side>>({});
  const uid = useId();
  const unresolved = conflicts.filter((f) => !choice[f.id]);
  const merged = Object.fromEntries(
    fields.map((f) => [
      f.id,
      choice[f.id] === 'theirs' || mine[f.id] === theirs[f.id]
        ? theirs[f.id]
        : mine[f.id],
    ])
  ) as T;
  const all = (side: Side) =>
    setChoice(Object.fromEntries(conflicts.map((f) => [f.id, side])));

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Alert severity='warning'>
        {theirAuthor} saved a newer version while you were editing.{' '}
        {conflicts.length} field
        {conflicts.length === 1 ? ' differs' : 's differ'}; choose which value
        to keep for each.
      </Alert>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button size='small' onClick={() => all('mine')}>
          Keep all mine
        </Button>
        <Button size='small' onClick={() => all('theirs')}>
          Keep all theirs
        </Button>
      </Box>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size='small' aria-label='Conflicting fields'>
          <TableHead>
            <TableRow>
              <TableCell>Field</TableCell>
              <TableCell>Your version</TableCell>
              <TableCell>{theirAuthor}’s version</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {fields.map((f) => {
              const conflict = mine[f.id] !== theirs[f.id];
              return (
                <TableRow
                  key={f.id}
                  role={conflict ? 'radiogroup' : undefined}
                  aria-label={
                    conflict ? `${f.label}: choose a version` : undefined
                  }
                >
                  <TableCell
                    component='th'
                    scope='row'
                    sx={{ fontWeight: 600 }}
                  >
                    {f.label}
                    {!conflict ? (
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{ display: 'block' }}
                      >
                        Same in both
                      </Typography>
                    ) : null}
                  </TableCell>
                  {(['mine', 'theirs'] as Side[]).map((side) => {
                    const value = (side === 'mine' ? mine : theirs)[f.id];
                    return (
                      <TableCell key={side}>
                        {conflict ? (
                          <Box
                            component='label'
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Radio
                              size='small'
                              name={`${uid}-${f.id}`}
                              checked={choice[f.id] === side}
                              onChange={() =>
                                setChoice({ ...choice, [f.id]: side })
                              }
                            />
                            <span>{value || '(empty)'}</span>
                          </Box>
                        ) : (
                          <Typography variant='body2' color='text.secondary'>
                            {value}
                          </Typography>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Button
          variant='contained'
          disabled={unresolved.length > 0}
          onClick={() => onResolve(merged)}
        >
          Save merged version
        </Button>
        <Typography role='status' variant='body2' color='text.secondary'>
          {unresolved.length
            ? `${unresolved.length} to choose`
            : 'Ready to save'}
        </Typography>
      </Box>
    </Box>
  );
}
