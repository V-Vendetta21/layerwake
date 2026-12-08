'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
  DataGrid,
  type GridColDef,
  type GridRowSelectionModel,
  type GridValidRowModel,
} from '@mui/x-data-grid';

/**
 * A records table with sorting, filtering, quick search, pagination and
 * row selection, using the free MIT Data Grid. Selection is kept by row id,
 * so it survives sorting, filtering and paging.
 */
export function SearchableRecordsGrid<
  R extends GridValidRowModel & { id: string },
>({
  rows,
  columns,
  label,
  pageSize = 5,
}: {
  rows: R[];
  columns: GridColDef<R>[];
  label: string;
  pageSize?: number;
}) {
  const [selection, setSelection] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });
  const chosen = rows.filter((r) => selection.ids.has(r.id));
  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}
    >
      <Box sx={{ height: 380 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          label={label}
          showToolbar
          checkboxSelection
          disableRowSelectionOnClick
          rowSelectionModel={selection}
          onRowSelectionModelChange={setSelection}
          pageSizeOptions={[pageSize, pageSize * 2]}
          initialState={{
            pagination: { paginationModel: { pageSize, page: 0 } },
          }}
          density='compact'
        />
      </Box>
      <Typography role='status' variant='body2'>
        {chosen.length
          ? `${chosen.length} selected: ${chosen.map((r) => String(r[columns[0].field])).join(', ')}`
          : 'No rows selected.'}
      </Typography>
    </Box>
  );
}
