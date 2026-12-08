'use client';

import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Snackbar from '@mui/material/Snackbar';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

export interface BulkRecord {
  id: string;
  name: string;
  status: string;
}

interface Operation {
  label: string;
  /** Exactly what changed: id and the status it had before. */
  before: { id: string; status: string }[];
  to: string;
}

/**
 * Apply a status to several rows at once, then undo exactly that operation:
 * only the rows it touched go back, each to the status it had before, even
 * if you've changed other rows since.
 */
export function ReversibleBulkAction({
  records,
  onChange,
  actions,
}: {
  records: BulkRecord[];
  onChange: (records: BulkRecord[]) => void;
  actions: { label: string; status: string }[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [last, setLast] = useState<Operation | null>(null);
  const recordsRef = useRef(records);
  recordsRef.current = records;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(!!last), [last]);

  const apply = (label: string, status: string) => {
    const touched = records.filter((r) => selected.includes(r.id));
    setLast({
      label,
      to: status,
      before: touched.map((r) => ({ id: r.id, status: r.status })),
    });
    onChange(
      records.map((r) => (selected.includes(r.id) ? { ...r, status } : r))
    );
    setSelected([]);
  };
  const undo = () => {
    if (!last) return;
    onChange(
      recordsRef.current.map((r) => {
        const was = last.before.find((b) => b.id === r.id);
        return was ? { ...r, status: was.status } : r;
      })
    );
    setLast(null);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {actions.map((a) => (
          <Button
            key={a.status}
            size='small'
            variant='outlined'
            disabled={!selected.length}
            onClick={() => apply(a.label, a.status)}
          >
            {a.label} {selected.length || ''}
          </Button>
        ))}
      </Box>
      <Table size='small' aria-label='Berth requests'>
        <TableHead>
          <TableRow>
            <TableCell padding='checkbox'>
              <Checkbox
                checked={selected.length === records.length}
                indeterminate={
                  selected.length > 0 && selected.length < records.length
                }
                onChange={(e) =>
                  setSelected(e.target.checked ? records.map((r) => r.id) : [])
                }
                slotProps={{ input: { 'aria-label': 'Select all requests' } }}
              />
            </TableCell>
            <TableCell>Boat</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map((r) => (
            <TableRow key={r.id} selected={selected.includes(r.id)}>
              <TableCell padding='checkbox'>
                <Checkbox
                  checked={selected.includes(r.id)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, r.id]
                        : selected.filter((x) => x !== r.id)
                    )
                  }
                  slotProps={{ input: { 'aria-label': r.name } }}
                />
              </TableCell>
              <TableCell>{r.name}</TableCell>
              <TableCell>{r.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Snackbar
        open={open}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity='success'
          variant='filled'
          action={
            <Button color='inherit' size='small' onClick={undo}>
              Undo
            </Button>
          }
        >
          {last
            ? `${last.label}: ${last.before.length} request${last.before.length === 1 ? '' : 's'}`
            : ''}
        </Alert>
      </Snackbar>
    </Box>
  );
}
