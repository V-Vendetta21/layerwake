'use client';

import { useId } from 'react';
import Radio from '@mui/material/Radio';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

export interface MatrixRow {
  id: string;
  label: string;
}
export interface MatrixChoice {
  id: string;
  label: string;
}

export interface PreferenceMatrixProps {
  rows: MatrixRow[];
  choices: MatrixChoice[];
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  caption: string;
}

/**
 * Several settings that share the same choices, laid out as a grid. Each row
 * is its own radio group named by its row label, so arrow keys move within a
 * row and Tab moves between rows.
 */
export function PreferenceMatrix({
  rows,
  choices,
  value,
  onChange,
  caption,
}: PreferenceMatrixProps) {
  const uid = useId();
  return (
    <Table size='small' aria-label={caption}>
      <TableHead>
        <TableRow>
          <TableCell>Setting</TableCell>
          {choices.map((c) => (
            <TableCell key={c.id} align='center' id={`${uid}-col-${c.id}`}>
              {c.label}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.id}
            role='radiogroup'
            aria-labelledby={`${uid}-row-${row.id}`}
          >
            <TableCell
              component='th'
              scope='row'
              id={`${uid}-row-${row.id}`}
              sx={{ fontWeight: 600 }}
            >
              {row.label}
            </TableCell>
            {choices.map((c) => (
              <TableCell key={c.id} align='center' padding='checkbox'>
                <Radio
                  name={`${uid}-${row.id}`}
                  value={c.id}
                  checked={value[row.id] === c.id}
                  onChange={() => onChange({ ...value, [row.id]: c.id })}
                  slotProps={{
                    input: { 'aria-label': `${row.label}: ${c.label}` },
                  }}
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
