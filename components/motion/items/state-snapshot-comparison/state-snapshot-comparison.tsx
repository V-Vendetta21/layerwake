'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

export type Flat = Record<string, string | number | boolean | null>;

export interface FieldChange {
  key: string;
  kind: 'added' | 'removed' | 'changed';
  before?: Flat[string];
  after?: Flat[string];
}

/** Field-by-field differences between two flat objects. */
export function diffSnapshots(before: Flat, after: Flat): FieldChange[] {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return keys.flatMap<FieldChange>((key) => {
    if (!(key in before)) return [{ key, kind: 'added', after: after[key] }];
    if (!(key in after)) return [{ key, kind: 'removed', before: before[key] }];
    return Object.is(before[key], after[key])
      ? []
      : [{ key, kind: 'changed', before: before[key], after: after[key] }];
  });
}

const show = (v: Flat[string] | undefined) =>
  v === undefined ? '—' : v === '' ? '(empty)' : String(v);

/**
 * Take a snapshot of some state, keep working, then see exactly what
 * changed since: field, before and after. Restore puts the snapshot back.
 * Handy for forms, settings and debugging. A Layerwake original.
 */
export function StateSnapshotComparison({
  current,
  snapshot,
  onSnapshot,
  onRestore,
  labels = {},
}: {
  current: Flat;
  snapshot: Flat | null;
  onSnapshot: () => void;
  onRestore: () => void;
  labels?: Record<string, string>;
}) {
  const changes = snapshot ? diffSnapshots(snapshot, current) : [];
  return (
    <Box
      sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button size='small' variant='outlined' onClick={onSnapshot}>
          {snapshot ? 'Take a new snapshot' : 'Take a snapshot'}
        </Button>
        <Button size='small' onClick={onRestore} disabled={!changes.length}>
          Restore snapshot
        </Button>
      </Box>
      {changes.length ? (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size='small' aria-label='Changes since the snapshot'>
            <TableHead>
              <TableRow>
                <TableCell>Field</TableCell>
                <TableCell>Snapshot</TableCell>
                <TableCell>Now</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {changes.map((c) => (
                <TableRow key={c.key}>
                  <TableCell component='th' scope='row'>
                    {labels[c.key] ?? c.key}
                  </TableCell>
                  <TableCell
                    sx={{
                      textDecoration:
                        c.kind === 'added' ? 'none' : 'line-through',
                    }}
                  >
                    {show(c.before)}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>
                    {show(c.after)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : null}
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {!snapshot
          ? 'No snapshot yet.'
          : changes.length
            ? `${changes.length} change${changes.length === 1 ? '' : 's'} since the snapshot: ${changes.map((c) => `${labels[c.key] ?? c.key} ${show(c.before)} → ${show(c.after)}`).join('; ')}.`
            : 'No changes since the snapshot.'}
      </Typography>
    </Box>
  );
}
