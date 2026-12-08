'use client';

import { Fragment, useId, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';

export interface ExpandableRow {
  id: string;
  cells: ReactNode[];
  /** Used as the row's name for the toggle and its detail region. */
  label: string;
  detail: ReactNode;
}

/**
 * Rows that open supplementary detail right beneath them. Each toggle names
 * its row and controls a region labelled by that row, so the detail is
 * never separated from what it describes.
 */
export function DetailExpansionTable({
  headers,
  rows,
  caption,
}: {
  headers: string[];
  rows: ExpandableRow[];
  caption: string;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const uid = useId();
  return (
    <Table size='small' aria-label={caption}>
      <TableHead>
        <TableRow>
          <TableCell padding='checkbox' />
          {headers.map((h) => (
            <TableCell key={h}>{h}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => {
          const expanded = open.includes(row.id);
          const region = `${uid}-${row.id}`;
          return (
            <Fragment key={row.id}>
              <TableRow
                sx={{ '& > td': { borderBottom: expanded ? 0 : undefined } }}
              >
                <TableCell padding='checkbox'>
                  <IconButton
                    size='small'
                    aria-expanded={expanded}
                    aria-controls={region}
                    aria-label={`${expanded ? 'Hide' : 'Show'} details for ${row.label}`}
                    onClick={() =>
                      setOpen(
                        expanded
                          ? open.filter((x) => x !== row.id)
                          : [...open, row.id]
                      )
                    }
                  >
                    {expanded ? (
                      <KeyboardArrowUp fontSize='small' />
                    ) : (
                      <KeyboardArrowDown fontSize='small' />
                    )}
                  </IconButton>
                </TableCell>
                {row.cells.map((c, i) => (
                  <TableCell
                    key={i}
                    component={i === 0 ? 'th' : 'td'}
                    scope={i === 0 ? 'row' : undefined}
                    sx={{ fontWeight: i === 0 ? 600 : 400 }}
                  >
                    {c}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell colSpan={headers.length + 1} sx={{ py: 0 }}>
                  <Collapse in={expanded} unmountOnExit>
                    <Box
                      id={region}
                      role='region'
                      aria-label={`Details for ${row.label}`}
                      sx={{ py: 1.5, pl: 6, fontSize: 13 }}
                    >
                      {row.detail}
                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
